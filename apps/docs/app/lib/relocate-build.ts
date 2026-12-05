import { existsSync, readdirSync, renameSync, rmdirSync } from "node:fs";
import path from "node:path";

/**
 * Deixa `build/client` publicável num subcaminho (`/Reactify/` no Pages).
 *
 * Com `basename`, o React Router grava as páginas em `client/<base>/`, os
 * assets em `client/assets` e o fallback de SPA em `client/index.html`. O
 * artefato é publicado na base, então tudo vai para a raiz de `client`: o
 * fallback vira `__spa-fallback.html` (o nome que ele tem sem base) e as
 * páginas sobem de `client/<base>/`. Sem base (`/`), nada muda. Arquivo da
 * base que colidiria com um da raiz lança erro em vez de sobrescrever.
 */
export function relocateBuild(clientDir: string, base: string): void {
  const sub = base.replace(/^\/+|\/+$/g, "");
  if (sub === "") return;
  const pagesDir = path.join(clientDir, ...sub.split("/"));
  if (!existsSync(pagesDir)) return;
  const entries = readdirSync(pagesDir);
  // O `index.html` da raiz é o fallback: ele sai do caminho antes da subida.
  for (const entry of entries) {
    if (entry !== "index.html" && existsSync(path.join(clientDir, entry))) {
      throw new Error(`relocateBuild: ${entry} já existe em ${clientDir}; a base não pode subir.`);
    }
  }
  const fallback = path.join(clientDir, "index.html");
  if (existsSync(fallback) && entries.includes("index.html")) {
    renameSync(fallback, path.join(clientDir, "__spa-fallback.html"));
  }
  for (const entry of entries) renameSync(path.join(pagesDir, entry), path.join(clientDir, entry));
  // Apaga as pastas da base, já vazias, de dentro para fora.
  let dir = pagesDir;
  while (dir !== clientDir) {
    rmdirSync(dir);
    dir = path.dirname(dir);
  }
}
