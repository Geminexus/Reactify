// ─────────────────────────────────────────────────────────────
// release-guard.mjs: o que precisa ser verdade ANTES do `changeset publish`.
//
// Roda no `ci:publish` (package.json da raiz), dentro do job `release` do
// `.github/workflows/release.yml`.
//
// Por que existe: a publicação é por OIDC Trusted Publisher, configurado POR
// PACOTE no npmjs.com, e um pacote que nunca foi publicado não tem onde
// configurar. Sem este guard, o primeiro push que casa o `paths` do release
// vira um erro opaco do npm e o job fica vermelho. Aqui a falha é clara:
// pacote inexistente no npm pede a primeira publicação local.
//
// O QUE ELE NÃO PROVA: que o Trusted Publisher de um pacote que já existe
// esteja configurado. Isso só o próprio publish revela.
//
// Rede: `npm view <pacote> versions --json`. E404 = pacote nunca publicado;
// qualquer outro erro reprova (falha fechada: sem resposta do npm não há como
// liberar o publish).
// ─────────────────────────────────────────────────────────────
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG_PATH = join(HERE, "..", "packages/reactify/package.json");

/** Lê a saída de `npm view versions --json`: o npm 12 sempre devolve array; o 11, string quando há uma versão só. */
export function npmViewVersions(out) {
  const text = out.trim();
  if (!text) return [];
  const parsed = JSON.parse(text);
  return (Array.isArray(parsed) ? parsed : [parsed]).flat().map(String);
}

/**
 * Os problemas que impedem o publish. `versions`: as versões publicadas, ou
 * `null` se o pacote não existe no npm. Versão local já publicada não é
 * problema: o `changeset publish` simplesmente não publica nada.
 */
export function releaseProblems(pkg, versions) {
  if (versions === null) {
    return [
      `${pkg.name} nunca foi publicado no npm, e o Trusted Publisher não existe para um pacote novo: ` +
        "publique a primeira versão com `make release:publish` (scripts/release-publish.mjs) e configure o Trusted Publisher.",
    ];
  }
  return [];
}

/** Versões publicadas de `name`, ou `null` se o pacote não existe (E404). */
function publishedVersions(name) {
  try {
    return npmViewVersions(
      execFileSync("npm", ["view", name, "versions", "--json"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }),
    );
  } catch (error) {
    const text = `${error.stdout ?? ""}${error.stderr ?? ""}`;
    if (/E404/.test(text)) return null;
    throw new Error(
      `npm view ${name} falhou: sem resposta do registry não há como liberar o publish:\n${text}`,
    );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const pkg = JSON.parse(readFileSync(PKG_PATH, "utf8"));
    const versions = publishedVersions(pkg.name);
    const problems = releaseProblems(pkg, versions);
    if (problems.length > 0) {
      for (const problem of problems) console.error(`::error::release-guard: ${problem}`);
      process.exit(1);
    }
    const pending = !versions.includes(pkg.version);
    console.log(
      `release-guard: OK. ${pkg.name}@${pkg.version} ${pending ? "será publicado" : "já está no npm"}.`,
    );
  } catch (error) {
    console.error(`::error::release-guard: ${error.message}`);
    process.exit(1);
  }
}
