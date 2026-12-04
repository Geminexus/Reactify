// Ajusta os imports dos `.d.ts` do `dist` para o consumidor de tipos.
//
// 1. Tira o import de efeito de CSS (`import "./docs.css";`). Ele vale no JS,
//    onde o bundler do consumidor carrega o CSS; no `.d.ts` não tem tipo, e o
//    TypeScript com `noUncheckedSideEffectImports` (padrão no 6) reprova.
// 2. Põe extensão nos imports relativos. O código-fonte importa sem extensão
//    (`./x`), e o tsc copia o especificador como está para o `.d.ts`. Com
//    `moduleResolution: nodenext` o consumidor não resolve `./x`; com `./x.js`
//    resolvem `nodenext` e `bundler`. Cada relativo vira `./x.js` ou
//    `./x/index.js`, conforme o `.d.ts` que existir.
//
// Roda em container (`make code:build`), depois do tsc.
import { existsSync, globSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const distDir = path.resolve(import.meta.dirname, "..", "dist");

// A linha inteira de `import "x.css";`, com qualquer especificador.
const CSS_SIDE_EFFECT = /^import\s*(["'])[^"']+\.css\1;?[ \t]*\r?\n/gm;

// `from "./x"`, `import("./x")` e `import "./x"`, só com especificador relativo.
const RELATIVE_SPECIFIER = /((?:\bfrom|\bimport)\s*\(?\s*)(["'])(\.\.?\/[^"']*)\2/g;

function withExtension(specifier, fromFile) {
  if (specifier.endsWith(".js")) return specifier;
  const base = path.resolve(path.dirname(fromFile), specifier);
  if (existsSync(`${base}.d.ts`)) return `${specifier}.js`;
  if (existsSync(path.join(base, "index.d.ts"))) return `${specifier}/index.js`;
  throw new Error(`fix-dts-imports: ${specifier} em ${fromFile} não tem .d.ts correspondente`);
}

const files = globSync("**/*.d.ts", { cwd: distDir }).map((file) => path.join(distDir, file));
let rewritten = 0;
let cssRemoved = 0;
for (const file of files) {
  const source = readFileSync(file, "utf8");
  const output = source
    .replace(CSS_SIDE_EFFECT, () => {
      cssRemoved += 1;
      return "";
    })
    .replace(RELATIVE_SPECIFIER, (match, prefix, quote, specifier) => {
      const next = withExtension(specifier, file);
      if (next === specifier) return match;
      rewritten += 1;
      return `${prefix}${quote}${next}${quote}`;
    });
  if (output !== source) writeFileSync(file, output);
}
console.log(
  `fix-dts-imports: ${rewritten} imports relativos com extensão e ${cssRemoved} imports de CSS removidos em ${files.length} .d.ts`,
);
