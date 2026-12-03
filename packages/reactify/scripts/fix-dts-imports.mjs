// Põe extensão nos imports relativos dos `.d.ts` do `dist`.
//
// O código-fonte importa sem extensão (`./x`), e o tsc copia o especificador
// como está para o `.d.ts`. Com `moduleResolution: nodenext` o consumidor não
// resolve `./x`; com `./x.js` resolvem `nodenext` e `bundler`. Cada relativo
// vira `./x.js` ou `./x/index.js`, conforme o `.d.ts` que existir. Roda em
// container (`make build`), depois do tsc.
import { existsSync, globSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const distDir = path.resolve(import.meta.dirname, "..", "dist");

// `from "./x"`, `import("./x")` e `import "./x"`, só com especificador relativo.
const RELATIVE_SPECIFIER = /((?:\bfrom|\bimport)\s*\(?\s*)(["'])(\.\.?\/[^"']*)\2/g;

function withExtension(specifier, fromFile) {
  // `.js` já está certo; `.css` (import de efeito, como `./docs.css`) não tem tipo.
  if (specifier.endsWith(".js") || specifier.endsWith(".css")) return specifier;
  const base = path.resolve(path.dirname(fromFile), specifier);
  if (existsSync(`${base}.d.ts`)) return `${specifier}.js`;
  if (existsSync(path.join(base, "index.d.ts"))) return `${specifier}/index.js`;
  throw new Error(`fix-dts-imports: ${specifier} em ${fromFile} não tem .d.ts correspondente`);
}

const files = globSync("**/*.d.ts", { cwd: distDir }).map((file) => path.join(distDir, file));
let rewritten = 0;
for (const file of files) {
  const source = readFileSync(file, "utf8");
  const output = source.replace(RELATIVE_SPECIFIER, (match, prefix, quote, specifier) => {
    const next = withExtension(specifier, file);
    if (next === specifier) return match;
    rewritten += 1;
    return `${prefix}${quote}${next}${quote}`;
  });
  if (output !== source) writeFileSync(file, output);
}
console.log(
  `fix-dts-imports: ${rewritten} imports relativos com extensão em ${files.length} .d.ts`,
);
