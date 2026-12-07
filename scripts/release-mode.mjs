// ─────────────────────────────────────────────────────────────
// release-mode.mjs: decide o que o `release.yml` faz neste push na `main`.
//
// Roda no começo do job, com o node que já vem no runner e sem instalar nada
// (só módulos nativos): é o passo barato que poupa pnpm e `node_modules` quando
// não há o que lançar.
//
//   version  há `.changeset/*.md` (fora o README): o bot abre ou atualiza o PR
//            "Version Packages";
//   publish  não há changeset e a versão do `package.json` ainda não está no
//            npm: é o merge do PR de versão, então publica;
//   none     nada a fazer.
//
// Rede: `npm view <pacote> versions --json`. E404 = pacote nunca publicado
// (tudo por publicar); qualquer outro erro reprova, porque sem resposta do npm
// um `none` falso deixaria a versão sem publicar em silêncio.
// Saída: `mode=<modo>` no `$GITHUB_OUTPUT` (e no stdout, para o log).
// ─────────────────────────────────────────────────────────────
import { appendFileSync, readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { npmViewVersions } from "./release-guard.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Os changesets pendentes de uma lista de nomes da pasta `.changeset/`. */
export function pendingChangesets(files) {
  return files.filter((file) => file.endsWith(".md") && file !== "README.md");
}

/** O modo do release: `version`, `publish` ou `none`. `published`: versões no npm. */
export function releaseMode({ changesets, published, version }) {
  if (changesets.length > 0) return "version";
  return published.includes(version) ? "none" : "publish";
}

/** Versões publicadas de `name`; `[]` se o pacote não existe (E404). */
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
    if (/E404/.test(text)) return [];
    throw new Error(`npm view ${name} falhou; sem resposta do registry não há como decidir:\n${text}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const pkg = JSON.parse(readFileSync(join(ROOT, "packages/reactify/package.json"), "utf8"));
    const changesets = pendingChangesets(readdirSync(join(ROOT, ".changeset")));
    // Com changeset pendente o modo já é `version`: poupa a ida à rede.
    const published = changesets.length > 0 ? [] : publishedVersions(pkg.name);
    const mode = releaseMode({ changesets, published, version: pkg.version });
    console.log(`release-mode: ${mode} (${pkg.name}@${pkg.version}, ${changesets.length} changeset(s) pendente(s)).`);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `mode=${mode}\n`);
  } catch (error) {
    console.error(`::error::release-mode: ${error.message}`);
    process.exit(1);
  }
}
