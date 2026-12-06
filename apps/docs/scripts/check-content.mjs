// Checagem rápida do conteúdo do site, sem o build inteiro (segundos, não 30 s):
// o que o build reprovaria no MDX e nas páginas, dito com o que fazer.
//
// - import com nome reservado do MDX (`props`, `components`);
// - import `?raw` de `examples/` que não existe;
// - `exampleRef("id")` sem o arquivo `examples/<slug>/<nome>.example.tsx`;
// - cerca `file=examples/…#região`: arquivo e região existem, a região fecha o
//   que abre e a cerca está vazia.
//
// Roda pelo `make docs:check` (e dentro do `make check:fast`).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { apiFact, apiFactKinds, parseApiFactRef } from "../app/api/api-facts.ts";
import { parseRegionMeta, regionOf } from "../app/lib/code-region.ts";
import { exampleIds } from "../app/lib/example-ids.ts";

/** Nomes que o MDX já põe no escopo: importar com eles esconde o do MDX. */
const RESERVED = new Set(["props", "components"]);

/**
 * Os problemas de uma página (`file`, relativo a `content/`), dado o texto e
 * os arquivos de `examples/` (caminho → texto). Lista vazia é página limpa.
 */
export function checkPage(file, text, examples, ids, loadApi = () => undefined) {
  const problems = [];
  const at = (line, message) => problems.push(`content/${file}:${line}: ${message}`);
  const lines = text.split("\n");
  lines.forEach((line, index) => {
    const n = index + 1;
    const imported = /^import\s+(\w+)\s+from\s+"([^"]+)"/.exec(line);
    if (imported && RESERVED.has(imported[1])) {
      at(n, `o import "${imported[1]}" esconde o "${imported[1]}" do MDX: use outro nome.`);
    }
    const raw = /from\s+"[^"]*examples\/([^"?]+)\?raw"/.exec(line);
    if (raw && !examples.has(raw[1])) {
      at(n, `importa examples/${raw[1]}, que não existe.`);
    }
    // No `.doc.tsx`, a marcação mora numa string: o `of` pode vir com aspas escapadas.
    for (const match of line.matchAll(
      /<(Api(?:Default|Values|Slots|Parts))\s+of=\\?"([^"\\]+)\\?"/g,
    )) {
      try {
        const kind = apiFactKinds[match[1]];
        const ref = parseApiFactRef(match[2], kind);
        const doc = loadApi(ref.component);
        if (!doc) throw new Error(`sem API gerada para "${ref.component}" (/api/<Nome>).`);
        apiFact(doc, kind, ref);
      } catch (error) {
        at(n, `<${match[1]} of="${match[2]}">: ${error.message}`);
      }
    }
    for (const match of line.matchAll(/exampleRef\(\s*"([^"]+)"/g)) {
      if (!ids.has(match[1])) {
        at(
          n,
          `exampleRef("${match[1]}") sem exemplo: crie examples/<slug>/<nome>.example.tsx com esse id.`,
        );
      }
    }
  });
  // Ids que quebram linha: `exampleRef(\n  "id"`.
  for (const match of text.matchAll(/exampleRef\(\s*\n\s*"([^"]+)"/g)) {
    if (!ids.has(match[1])) {
      const n = text.slice(0, match.index).split("\n").length;
      at(
        n,
        `exampleRef("${match[1]}") sem exemplo: crie examples/<slug>/<nome>.example.tsx com esse id.`,
      );
    }
  }
  for (let index = 0; index < lines.length; index += 1) {
    const fence = /^```\w*\s+(.*)$/.exec(lines[index]);
    if (!fence) continue;
    let ref;
    try {
      ref = parseRegionMeta(fence[1]);
    } catch (error) {
      at(index + 1, error.message);
      continue;
    }
    if (!ref) continue;
    const body = [];
    let end = index + 1;
    while (end < lines.length && !lines[end].startsWith("```")) body.push(lines[end++]);
    if (body.join("").trim() !== "") {
      at(
        index + 1,
        `a cerca de file=examples/${ref.path}#${ref.region} tem código escrito: deixe-a vazia.`,
      );
    }
    const source = examples.get(ref.path);
    if (source === undefined) {
      at(index + 1, `file=examples/${ref.path}: o arquivo não existe.`);
    } else {
      try {
        regionOf(source, ref.region, ref.path);
      } catch (error) {
        at(index + 1, error.message);
      }
    }
    index = end;
  }
  return problems;
}

function walk(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full, base) : [path.relative(base, full)];
  });
}

function main() {
  const root = path.resolve(import.meta.dirname, "..");
  const examplesDir = path.join(root, "examples");
  const contentDir = path.join(root, "content");
  const exampleFiles = walk(examplesDir);
  const examples = new Map(
    exampleFiles.map((file) => [file, readFileSync(path.join(examplesDir, file), "utf8")]),
  );
  const ids = new Set(exampleIds(exampleFiles));
  const apiDir = path.join(root, "generated/api");
  const loadApi = (name) => {
    const full = path.join(apiDir, `${name}.json`);
    return existsSync(full) ? JSON.parse(readFileSync(full, "utf8")) : undefined;
  };
  const pages = walk(contentDir).filter((file) => /\.(mdx|doc\.tsx|doc\.ts)$/.test(file));
  const problems = pages.flatMap((file) =>
    checkPage(file, readFileSync(path.join(contentDir, file), "utf8"), examples, ids, loadApi),
  );
  if (problems.length > 0) {
    console.error(`docs:check: ${problems.length} problema(s):`);
    for (const problem of problems) console.error(`- ${problem}`);
    process.exit(1);
  }
  console.log(`docs:check: ok (${pages.length} páginas, ${ids.size} exemplos)`);
}

if (existsSync(process.argv[1] ?? "") && import.meta.url === `file://${process.argv[1]}`) main();
