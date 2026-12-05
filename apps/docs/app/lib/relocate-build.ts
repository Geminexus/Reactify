import {
  copyFileSync,
  existsSync,
  readdirSync,
  renameSync,
  rmdirSync,
  rmSync,
  statSync,
} from "node:fs";
import path from "node:path";

const isDir = (file: string) => statSync(file).isDirectory();

// Os arquivos de `from` que já existem em `to` (relativos a `to`); pasta com
// pasta de mesmo nome não colide: o conteúdo se junta.
function collisions(from: string, to: string, prefix = ""): string[] {
  return readdirSync(from).flatMap((entry) => {
    const source = path.join(from, entry);
    const target = path.join(to, entry);
    if (!existsSync(target)) return [];
    if (isDir(source) && isDir(target)) return collisions(source, target, `${prefix}${entry}/`);
    return [`${prefix}${entry}`];
  });
}

// Move o conteúdo de `from` para `to`, juntando as pastas de mesmo nome.
function merge(from: string, to: string): void {
  for (const entry of readdirSync(from)) {
    const source = path.join(from, entry);
    const target = path.join(to, entry);
    if (existsSync(target)) {
      merge(source, target);
      rmdirSync(source);
    } else {
      renameSync(source, target);
    }
  }
}

/**
 * Deixa `build/client` publicável num subcaminho (`/Reactify/` no Pages).
 *
 * Com `basename`, o React Router grava as páginas em `client/<base>/`, os
 * assets em `client/assets`, o `public/` (o JSON da API) na raiz e o fallback
 * de SPA em `client/index.html`. O artefato é publicado na base, então tudo
 * vai para a raiz de `client`: o fallback vira `__spa-fallback.html` (o nome
 * que ele tem sem base) e as páginas sobem de `client/<base>/`, juntando-se à
 * pasta de mesmo nome da raiz (`api/`). Sem base (`/`), nada muda. Arquivo da
 * base que colidiria com um da raiz lança erro antes de mover qualquer coisa.
 */
export function relocateBuild(clientDir: string, base: string): void {
  const sub = base.replace(/^\/+|\/+$/g, "");
  if (sub === "") return;
  const pagesDir = path.join(clientDir, ...sub.split("/"));
  if (!existsSync(pagesDir)) return;
  // O `index.html` da raiz é o fallback: ele sai do caminho antes da subida.
  const clashes = collisions(pagesDir, clientDir).filter((file) => file !== "index.html");
  if (clashes.length > 0) {
    throw new Error(
      `relocateBuild: ${clashes.join(", ")} já existe em ${clientDir}; a base não pode subir.`,
    );
  }
  const fallback = path.join(clientDir, "index.html");
  if (existsSync(fallback) && existsSync(path.join(pagesDir, "index.html"))) {
    renameSync(fallback, path.join(clientDir, "__spa-fallback.html"));
  }
  merge(pagesDir, clientDir);
  // Apaga as pastas da base, já vazias, de dentro para fora.
  let dir = pagesDir;
  while (dir !== clientDir) {
    rmdirSync(dir);
    dir = path.dirname(dir);
  }
}

/**
 * Apaga o `<caminho>.data` que o React Router grava ao lado de cada rota de
 * recurso pré-renderizada (`/llms.txt` → `llms.txt.data`): o navegador nunca
 * pede os dados de um arquivo. Rode depois do `relocateBuild`.
 */
export function removeResourceData(clientDir: string, paths: readonly string[]): void {
  for (const item of paths) {
    rmSync(path.join(clientDir, ...`${item}.data`.split("/").filter(Boolean)), { force: true });
  }
}

/**
 * Copia o fallback de SPA (`__spa-fallback.html`) para o `404.html` da raiz
 * de `client`: o Pages o serve a todo endereço sem arquivo, e o router abre
 * nele a página "não encontrada" do site, já na base. Rode depois do
 * `relocateBuild`. Sem fallback, nada muda.
 */
export function writeNotFoundPage(clientDir: string): void {
  const fallback = path.join(clientDir, "__spa-fallback.html");
  if (existsSync(fallback)) copyFileSync(fallback, path.join(clientDir, "404.html"));
}
