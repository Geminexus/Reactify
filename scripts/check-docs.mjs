// Os guias para quem desenvolve (e para os agentes) não podem envelhecer em
// silêncio. Esta checagem confere, nos `.md` de instrução:
//
// - todo `make alvo` citado em código existe no Makefile;
// - todo caminho citado em código existe no repositório (pelo fim do caminho:
//   `fields/conventional.tsx` casa com `packages/reactify/src/components/form/
//   fields/conventional.tsx`);
// - os blocos gerados (entre `<!-- gerado:nome -->` e `<!-- /gerado -->`)
//   batem com a fonte: a lista de skills sai de `.claude/skills/`; a das
//   props por breakpoint, da API gerada do site.
//
// `--write` regenera os blocos. Roda pelo `make docs:refs` (dentro do
// `make gate:full` e do `make check:fast`).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

/** Os arquivos de instrução conferidos. */
export const GUIDES = [
  "AGENTS.md",
  "CONTRIBUTING.md",
  "docs/testing-policy.md",
  "packages/reactify/AGENTS.md",
];

/** Os alvos do Makefile (`code\:verify` vira `code:verify`). */
export function makeTargets(makefile) {
  const targets = new Set();
  for (const line of makefile.split("\n")) {
    const match = /^([a-z][\w-]*(?:\\:[\w:-]+)?)\s*:(?!=)/.exec(line);
    if (match) targets.add(match[1].replace(/\\/g, ""));
  }
  return targets;
}

/** O texto citado em código (entre crases), uma entrada por citação. */
function codeSpans(text) {
  return [...text.matchAll(/`([^`\n]+)`/g)].map((match) => match[1]);
}

/** Parece caminho do repositório: tem barra e termina em extensão ou em `/`. */
function looksLikePath(span) {
  if (/[<>*…{}|$=~\s]|^https?:|^@|^\/|^\.\.\/|^#/.test(span)) return false;
  return span.includes("/") && (/\.[a-z]{2,4}$/.test(span) || span.endsWith("/"));
}

/**
 * Os problemas de um guia: alvo do make e caminho que não existem. `files` é a
 * lista de arquivos do git; `targets`, os alvos do Makefile; `ignored` diz se
 * o caminho é de pasta gerada, fora do git (`.cache/`, `generated/api/`).
 */
export function checkGuide(name, text, files, targets, ignored = () => false) {
  const problems = [];
  for (const span of codeSpans(text)) {
    const make = /^make (?:-s )?([a-z][\w:-]*[a-z])\b/.exec(span);
    if (make && !targets.has(make[1])) {
      problems.push(`${name}: \`${span}\`: o alvo "${make[1]}" não existe no Makefile.`);
    }
    if (looksLikePath(span)) {
      const path = span.replace(/\/$/, "");
      const exists = files.some(
        (file) =>
          file === path ||
          file.endsWith(`/${path}`) ||
          file.startsWith(`${path}/`) ||
          file.includes(`/${path}/`),
      );
      if (!exists && !ignored(path))
        problems.push(`${name}: \`${span}\`: o caminho não existe no repositório.`);
    }
  }
  return problems;
}

/** Troca o miolo de cada bloco gerado pelo texto dado; devolve o texto novo. */
export function fillGenerated(text, blocks) {
  return text.replace(
    /(<!-- gerado:([\w-]+) -->)\n*[\s\S]*?\n*(<!-- \/gerado -->)/g,
    (whole, open, name, close) => (// Linha em branco em volta: o formato que o prettier dá ao Markdown.
      name in blocks ? `${open}\n\n${blocks[name]}\n\n${close}` : whole),
  );
}

/**
 * As props que aceitam valor por breakpoint, por prop, com as peças que as
 * têm (o `responsive` da API gerada; o `hide`, comum a todas, fica de fora).
 */
export function responsiveBlock(apis) {
  const byProp = new Map();
  for (const api of apis) {
    for (const prop of api.props ?? []) {
      if (!prop.responsive || prop.name === "hide") continue;
      byProp.set(prop.name, [...(byProp.get(prop.name) ?? []), api.name]);
    }
  }
  return [...byProp]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([prop, owners]) => `- \`${prop}\`: ${owners.sort().join(", ")}`)
    .join("\n");
}

/** A lista de skills do projeto, para o mapa do `AGENTS.md`. */
export function skillsBlock(names) {
  return `  ${[...names]
    .sort()
    .map((name) => `\`${name}\``)
    .join(", ")}`;
}

function main() {
  const write = process.argv.includes("--write");
  const files = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean);
  const targets = makeTargets(readFileSync("Makefile", "utf8"));
  const guides = [...GUIDES, ...files.filter((file) => /^docs\/agents\/[^/]+\.md$/.test(file))];
  const skills = readdirSync(".claude/skills", { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  const blocks = { skills: skillsBlock(skills) };
  // A lista de props por breakpoint sai da API gerada (`make docs:build` ou
  // `docs:up` a geram); sem ela, o bloco fica como está.
  const apiDir = "apps/docs/generated/api";
  if (existsSync(apiDir)) {
    const apis = readdirSync(apiDir)
      .filter((file) => file.endsWith(".json"))
      .map((file) => JSON.parse(readFileSync(`${apiDir}/${file}`, "utf8")));
    blocks["responsive-props"] = responsiveBlock(apis);
  }
  // Pasta gerada (fora do git) vale: a raiz ou um app a ignora no `.gitignore`.
  // Também com a barra no fim: padrão de pasta (`.superpowers/`) só casa com
  // pasta, e num clone novo, sem ela no disco, o git não sabe que é uma.
  const ignored = (path) =>
    [".", "apps/docs", "apps/storybook", "packages/reactify"].some((base) =>
      [`${base}/${path}`, `${base}/${path}/`].some((candidate) => {
        try {
          execFileSync("git", ["check-ignore", "-q", "--no-index", candidate]);
          return true;
        } catch {
          return false;
        }
      }),
    );

  const problems = [];
  for (const name of guides) {
    const text = readFileSync(name, "utf8");
    const filled = fillGenerated(text, blocks);
    if (filled !== text) {
      if (write) writeFileSync(name, filled);
      else
        problems.push(`${name}: bloco gerado desatualizado; rode \`make docs:refs ARGS=--write\`.`);
    }
    problems.push(...checkGuide(name, filled, files, targets, ignored));
  }
  if (problems.length > 0) {
    console.error(`docs:refs: ${problems.length} problema(s) nos guias:`);
    for (const problem of problems) console.error(`- ${problem}`);
    process.exit(1);
  }
  console.log(`docs:refs: ok (${guides.length} guias)`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
