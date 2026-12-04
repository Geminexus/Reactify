// ─────────────────────────────────────────────────────────────
// bootstrap-npm-package.mjs: a primeira publicação de @geminexus/reactify.
//
// Uso exclusivo do dono, uma vez. Roda em container, pelo `make`:
//
//   git fetch origin main          # no host: o script só lê o origin/main local
//   NPM_TOKEN=<token> make release:npm-bootstrap
//
// Por que existe: a publicação é por OIDC Trusted Publisher, configurado POR
// PACOTE no npmjs.com, e um pacote que nunca foi publicado não tem página onde
// configurar. A primeira versão sai à mão, com token; depois o CI (release.yml)
// assume.
//
// Publicar é IRREVERSÍVEL, então o script recusa tudo o que não for exatamente
// o bootstrap e pede confirmação antes do publish. Ordem:
//   1. checagens (main limpa e igual ao origin/main local, versão ≠ 0.0.0,
//      pacote NOVO no npm, credencial válida);
//   2. publish só do pacote (`pnpm publish`: o prepublishOnly constrói o dist);
//   3. confere a versão no registry;
//   4. espera você configurar o Trusted Publisher no npmjs.com;
//   5. imprime os comandos da tag `<pacote>@<versão>` para você rodar no host.
//
// O container não tem chave SSH nem fala com o origin: o script só lê o git
// (branch, árvore limpa, origin/main já buscado) e nunca roda fetch, tag nem
// push. Esses ficam com o dono, no host.
//
// O token nunca vai para a linha de comando: o `make` o repassa por ambiente,
// ele é gravado num .npmrc temporário (modo 600) apontado por
// `npm_config_userconfig` (o npm e o pnpm leem) e apagado no fim, aconteça o que
// acontecer. Revogue o token depois do bootstrap.
// ─────────────────────────────────────────────────────────────
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PKG_NAME = "@geminexus/reactify";
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..");

/**
 * O que impede o bootstrap. `state`: `pkg` (o package.json), `branch`, `dirty`,
 * `ahead`/`behind` (em relação a origin/main), `registry` (versões publicadas,
 * ou `null` se o pacote nunca existiu no npm) e `npmUser` (`null` sem credencial).
 */
export function bootstrapProblems(state) {
  const { pkg, branch, dirty, ahead, behind, registry, npmUser } = state;
  const problems = [];
  if (pkg.private === true) problems.push(`${PKG_NAME} é privado: não vai para o npm.`);
  if (pkg.version === "0.0.0") {
    problems.push(`${PKG_NAME} está em 0.0.0: publicar um pacote vazio não tem volta.`);
  }
  if (branch !== "main") problems.push(`rode na main atualizada (branch atual: ${branch}).`);
  if (dirty) problems.push("a árvore tem alterações não commitadas: o tarball sairia delas.");
  if (ahead > 0 || behind > 0) {
    problems.push(
      `a main local não bate com origin/main (${ahead} à frente, ${behind} atrás): no host, rode \`git fetch origin main\` e \`git pull\`.`,
    );
  }
  if (registry !== null) {
    problems.push(
      `${PKG_NAME} já existe no npm (${registry.length} versões): não é bootstrap, o CI publica pelo Trusted Publisher.`,
    );
  }
  if (npmUser === null) {
    problems.push("sem credencial do npm: rode `NPM_TOKEN=<token> make release:npm-bootstrap`.");
  }
  return problems;
}

/** Argumentos do `pnpm` no publish: só o pacote (o pnpm troca o `workspace:`). */
export function publishArgs() {
  return ["--filter", PKG_NAME, "publish", "--access", "public", "--no-git-checks"];
}

/** Comandos da tag `<pacote>@<versão>`, presa ao commit publicado, para o host. */
export function tagCommands(spec, sha) {
  return ["git fetch --tags origin", `git tag ${spec} ${sha}`, `git push origin ${spec}`];
}

/** Conteúdo do .npmrc temporário com o token. */
export function npmrcFor(token) {
  return `//registry.npmjs.org/:_authToken=${token}\n`;
}

const git = (...args) => execFileSync("git", args, { cwd: REPO, encoding: "utf8" }).trim();

/** Versões publicadas, ou `null` se o pacote não existe (E404). Outro erro aborta. */
function publishedVersions(env) {
  try {
    const out = execFileSync("npm", ["view", PKG_NAME, "versions", "--json"], {
      encoding: "utf8",
      env,
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    if (!out) return [];
    const parsed = JSON.parse(out);
    return (Array.isArray(parsed) ? parsed : [parsed]).flat().map(String);
  } catch (error) {
    const text = `${error.stdout ?? ""}${error.stderr ?? ""}`;
    if (/E404/.test(text)) return null;
    throw new Error(`npm view ${PKG_NAME} falhou: sem resposta do registry não dá para seguir:\n${text}`);
  }
}

function npmWhoami(env) {
  const r = spawnSync("npm", ["whoami"], { encoding: "utf8", env });
  return r.status === 0 ? r.stdout.trim() : null;
}

function run(cmd, args, env) {
  const r = spawnSync(cmd, args, { cwd: REPO, env, stdio: "inherit" });
  if (r.status !== 0) throw new Error(`\`${cmd} ${args.join(" ")}\` saiu com ${r.status}.`);
}

async function main() {
  let tmp = null;
  const env = { ...process.env };
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const confirm = async (question) => (await rl.question(`${question} [s/N] `)).trim().toLowerCase() === "s";

  try {
    if (process.env.NPM_TOKEN) {
      tmp = mkdtempSync(join(tmpdir(), "reactify-npm-"));
      const npmrc = join(tmp, ".npmrc");
      writeFileSync(npmrc, npmrcFor(process.env.NPM_TOKEN), { mode: 0o600 });
      env.npm_config_userconfig = npmrc;
      delete env.NPM_TOKEN;
    }

    // Só leitura: o origin/main é o que o dono buscou no host antes.
    const [behind, ahead] = git("rev-list", "--left-right", "--count", "origin/main...HEAD")
      .split(/\s+/)
      .map(Number);
    const pkg = JSON.parse(readFileSync(join(REPO, "packages/reactify/package.json"), "utf8"));
    const state = {
      pkg,
      branch: git("rev-parse", "--abbrev-ref", "HEAD"),
      dirty: git("status", "--porcelain", "--untracked-files=no") !== "",
      ahead,
      behind,
      registry: publishedVersions(env),
      npmUser: npmWhoami(env),
    };

    const problems = bootstrapProblems(state);
    if (problems.length > 0) {
      console.error(`bootstrap de ${PKG_NAME} recusado:`);
      for (const p of problems) console.error(`  - ${p}`);
      process.exitCode = 1;
      return;
    }

    const spec = `${PKG_NAME}@${pkg.version}`;
    console.log(`Vai publicar ${spec} no npm como ${state.npmUser}. Isso é IRREVERSÍVEL.`);
    if (!(await confirm(`Publicar ${spec}?`))) {
      console.log("Nada publicado.");
      return;
    }

    const sha = git("rev-parse", "HEAD");
    run("pnpm", publishArgs(), env);

    // O registry pode demorar alguns segundos para servir a versão nova.
    let live = false;
    for (let i = 0; i < 10 && !live; i++) {
      live = (publishedVersions(env) ?? []).includes(pkg.version);
      if (!live) await new Promise((r) => setTimeout(r, 3000));
    }
    console.log(live ? `${spec} está no npm.` : `${spec} ainda não aparece no \`npm view\`: confira antes de seguir.`);

    console.log(
      [
        "",
        "Agora configure o Trusted Publisher:",
        `  npmjs.com > ${PKG_NAME} > Settings > Trusted Publisher > GitHub Actions`,
        "  organização geminexus · repositório Reactify · workflow release.yml",
        "",
      ].join("\n"),
    );
    await rl.question("Enter quando estiver configurado... ");

    console.log(
      [
        "",
        `Se a tag ${spec} ainda não existe no origin, rode no host:`,
        ...tagCommands(spec, sha).map((command) => `  ${command}`),
        "",
        "Bootstrap concluído. Revogue o token usado (npmjs.com > Access Tokens).",
      ].join("\n"),
    );
  } finally {
    rl.close();
    if (tmp) rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
