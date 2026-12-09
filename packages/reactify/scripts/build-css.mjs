// Monta o CSS publicado em `dist`, espelhando `src` (styles e foundations).
//
// O `@import` de pacote de terceiros (`shadcn/tailwind.css`, `tw-animate-css`,
// `sonner/dist/styles.css`) é resolvido no `node_modules` e embutido no lugar,
// para o consumidor não precisar desses pacotes. O `@import` relativo fica como
// está, e as diretivas do Tailwind (`@theme`, `@custom-variant`, `@utility`...)
// seguem cruas: quem compila é o Tailwind do consumidor. Roda em container
// (`make code:build`).
import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const packageDir = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(packageDir, "src");
const distDir = path.join(packageDir, "dist");

const IMPORT_LINE = /^@import "([^"]+)";$/gm;
const LEFTOVER_IMPORT =
  /@import\s+(?:url\(\s*)?(?:"(?<double>[^"]+)"|'(?<single>[^']+)'|(?<bare>[^\s"')]+))/g;

// `@scope/nome/sub` → ["@scope/nome", "sub"]; `nome` → ["nome", ""].
function splitSpecifier(specifier) {
  const parts = specifier.split("/");
  const nameLength = specifier.startsWith("@") ? 2 : 1;
  return [parts.slice(0, nameLength).join("/"), parts.slice(nameLength).join("/")];
}

function findPackageDir(name) {
  for (let dir = packageDir; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, "node_modules", name);
    if (existsSync(path.join(candidate, "package.json"))) return candidate;
    if (dir === path.dirname(dir)) throw new Error(`build-css: pacote não encontrado: ${name}`);
  }
}

// Resolve pelo `exports` do pacote: alvo em string ou na condição `style`.
function resolveCssImport(specifier) {
  const [name, subpath] = splitSpecifier(specifier);
  const dir = findPackageDir(name);
  const manifest = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
  const target = manifest.exports?.[subpath ? `./${subpath}` : "."];
  const file = typeof target === "string" ? target : target?.style;
  if (typeof file !== "string" || !file.endsWith(".css")) {
    throw new Error(`build-css: ${specifier} não tem alvo CSS no exports`);
  }
  return path.join(dir, file);
}

function inlineThirdParty(css, source) {
  return css.replace(IMPORT_LINE, (line, specifier) => {
    if (specifier.startsWith(".")) return line;
    const content = readFileSync(resolveCssImport(specifier), "utf8");
    if (content.includes("@import")) {
      throw new Error(
        `build-css: ${specifier} (de ${source}) tem @import próprio; embutir não basta`,
      );
    }
    return `/* Embutido de ${specifier}. */\n${content.trim()}`;
  });
}

const files = globSync("**/*.css", { cwd: srcDir, exclude: ["docs/**", "test/**"] });
for (const file of files) {
  const output = inlineThirdParty(readFileSync(path.join(srcDir, file), "utf8"), file);
  // Qualquer forma de `@import`: aspas duplas ou simples, com ou sem `url()`.
  const leftover = [...output.matchAll(LEFTOVER_IMPORT)]
    .map(({ groups }) => groups.double ?? groups.single ?? groups.bare)
    .find((specifier) => !specifier.startsWith("."));
  if (leftover) throw new Error(`build-css: @import de pacote sobrou em ${file}: ${leftover}`);
  const target = path.join(distDir, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, output);
}
console.log(`build-css: ${files.length} arquivos em dist`);
