// Depois do `pagefind`: apaga a UI pronta que ele grava junto do índice
// (`pagefind-ui.*`, `pagefind-component-ui.*`, `pagefind-modular-ui.*` e o
// `pagefind-highlight.js`). O site busca pela `CommandPalette` do kit e só usa
// o `pagefind.js`, o worker, o wasm e o índice; o resto iria ao Pages à toa.
import fs from "node:fs";
import path from "node:path";

// `DOCS_BUILD_DIR`: a pasta do build (`build`; o do e2e é `build-e2e`).
const buildDir = process.env.DOCS_BUILD_DIR || "build";
const dir = path.resolve(import.meta.dirname, "..", buildDir, "client/pagefind");
const unused = /^pagefind-((component|modular)-)?ui\.(js|css)$|^pagefind-highlight\.js$/;

for (const file of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
  if (unused.test(file)) fs.rmSync(path.join(dir, file));
}
