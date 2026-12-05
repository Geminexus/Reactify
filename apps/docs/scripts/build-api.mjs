// Gera a API de cada peça pública do kit a partir dos tipos: um `ApiDoc` por
// componente (raiz do pacote) e por primitivo (`/primitives`), em
// `generated/api/` (o site lê) e em `public/api/` (o mesmo JSON, servido em
// `/api/<Nome>.json` para agentes). Roda antes do `dev` e do `build`.
//
// O formato está em `app/api/api-doc.ts`. Props vêm do `react-docgen-typescript`
// (só as declaradas no pacote: as herdadas do DOM e do Base UI ficam fora);
// slots e partes, do checker do TypeScript.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import docgen from "react-docgen-typescript";
import ts from "typescript";

/** Largura a partir da qual a união quebra em linhas (tipo da tabela). */
const unionWidth = 40;

const compilerOptions = {
  jsx: ts.JsxEmit.ReactJSX,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ES2022,
  strict: true,
  skipLibCheck: true,
  noEmit: true,
};

// Prop declarada no pacote: o programa só tem o fonte do pacote e o
// `node_modules` (DOM, React, Base UI). O docgen grava o caminho relativo a
// um ancestral do `cwd`, por isso a regra olha o `node_modules`, não a pasta.
function isOwnDeclaration(fileName) {
  return !fileName.split(/[\\/]/).includes("node_modules");
}

// Divide no `|` de primeiro nível (fora de parênteses, colchetes, chaves,
// sinais de tipo e aspas). O `>` de `=>` não fecha nada.
function splitTopLevel(type) {
  const members = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let index = 0; index < type.length; index += 1) {
    const char = type[index];
    if (quote) {
      if (char === quote && type[index - 1] !== "\\") quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") quote = char;
    else if ("([{<".includes(char)) depth += 1;
    else if (")]}".includes(char) || (char === ">" && type[index - 1] !== "=")) depth -= 1;
    else if (char === "|" && depth === 0) {
      members.push(type.slice(start, index).trim());
      start = index + 1;
    }
  }
  members.push(type.slice(start).trim());
  return members.filter(Boolean);
}

// Tira os parênteses que envolvem o tipo inteiro: `(() => void)` vira `() => void`.
function unwrap(type) {
  if (!type.startsWith("(") || !type.endsWith(")")) return type;
  let depth = 0;
  for (let index = 0; index < type.length; index += 1) {
    if (type[index] === "(") depth += 1;
    else if (type[index] === ")") depth -= 1;
    if (depth === 0 && index < type.length - 1) return type;
  }
  return type.slice(1, -1).trim();
}

/**
 * O tipo como o TS escreve, sem o `undefined` da prop opcional; a união que
 * passa de `unionWidth` quebra em linhas que começam por `| `.
 */
export function formatType(raw) {
  const members = splitTopLevel(raw).filter((member) => member !== "undefined");
  if (members.length === 1) return unwrap(members[0]);
  const single = members.join(" | ");
  if (single.length <= unionWidth) return single;
  const lines = [];
  let line = "";
  for (const member of members) {
    const next = line === "" ? member : `${line} | ${member}`;
    if (line !== "" && next.length > unionWidth) {
      lines.push(line);
      line = member;
    } else {
      line = next;
    }
  }
  lines.push(line);
  return lines.join("\n| ");
}

/** O padrão escrito no TSDoc (`Padrão: \`x\``), quando o docgen não acha um. */
export function tsdocDefault(description) {
  return /Padrão:?\s*`([^`]+)`/.exec(description)?.[1];
}

// Nome de componente: PascalCase (fora constantes como `SUCCESS_VISIBLE_MS`).
function isComponentName(name) {
  return /^[A-Z][A-Za-z0-9]*$/.test(name) && /[a-z]/.test(name);
}

// As exportações de um índice: nome → { símbolo final, arquivo da declaração }.
function exportsOf(checker, program, indexFile) {
  const source = program.getSourceFile(indexFile);
  if (!source) throw new Error(`build-api: índice não encontrado: ${indexFile}`);
  const moduleSymbol = checker.getSymbolAtLocation(source);
  const result = new Map();
  for (const symbol of moduleSymbol ? checker.getExportsOfModule(moduleSymbol) : []) {
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const declaration = target.declarations?.[0];
    if (!declaration) continue;
    result.set(symbol.name, {
      symbol: target,
      file: path.resolve(declaration.getSourceFile().fileName),
    });
  }
  return result;
}

// Os literais de uma lista `as const` (tupla ou array de união).
function literalsOf(checker, symbol) {
  const type = checker.getTypeOfSymbol(symbol);
  const values = [];
  for (const argument of checker.getTypeArguments(type)) {
    const members = argument.isUnion() ? argument.types : [argument];
    for (const member of members) if (member.isStringLiteral()) values.push(member.value);
  }
  return values;
}

// As chaves do tipo de `slots` na primeira assinatura do componente.
function slotsOf(checker, symbol) {
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  if (!declaration) return [];
  const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
  const parameter = type.getCallSignatures()[0]?.parameters[0];
  if (!parameter) return [];
  const slots = checker.getTypeOfSymbol(parameter).getProperty("slots");
  if (!slots) return [];
  return checker
    .getNonNullableType(checker.getTypeOfSymbol(slots))
    .getProperties()
    .map((property) => property.name);
}

/**
 * Lê os componentes exportados por cada índice de `entries` e devolve um
 * `ApiDoc` por peça, com o caminho do JSON (`Button`, `primitives/Button`).
 *
 * @param {object} options
 * @param {string[]} options.files os `.tsx` onde o docgen procura componentes.
 * @param {{ index: string, import: string, dir: string }[]} options.entries cada
 *   índice público, o import que o consumidor escreve e a pasta do JSON.
 */
export function extractApi({ files, entries }) {
  const program = ts.createProgram(
    [...files, ...entries.map((entry) => entry.index)],
    compilerOptions,
  );
  const checker = program.getTypeChecker();
  const parser = docgen.withCompilerOptions(compilerOptions, {
    savePropValueAsString: true,
    shouldRemoveUndefinedFromOptional: true,
    propFilter: (prop) => (prop.declarations ?? []).some((item) => isOwnDeclaration(item.fileName)),
  });
  const components = parser.parseWithProgramProvider(files, () => program);

  const result = [];
  for (const entry of entries) {
    const exported = exportsOf(checker, program, entry.index);
    const seen = new Set();
    for (const component of components) {
      const name = component.exportName ?? component.displayName;
      const target = exported.get(name);
      if (!isComponentName(name) || seen.has(name)) continue;
      if (!target || target.file !== path.resolve(component.filePath)) continue;
      seen.add(name);

      const props = [];
      const events = [];
      for (const prop of Object.values(component.props)) {
        const type = formatType(prop.type.name);
        if (/^on[A-Z]/.test(prop.name)) {
          events.push({ name: prop.name, type, description: prop.description });
          continue;
        }
        const fallback = tsdocDefault(prop.description);
        const value = prop.defaultValue?.value;
        const found = value === undefined || value === null ? fallback : String(value);
        props.push({
          name: prop.name,
          type,
          ...(found === undefined ? {} : { default: found }),
          description: prop.description,
          required: prop.required,
        });
      }

      const partsName = `${name[0].toLowerCase()}${name.slice(1)}Parts`;
      const parts = exported.get(partsName);
      const doc = {
        name,
        description: component.description,
        import: entry.import,
        props,
        events,
        slots: slotsOf(checker, target.symbol),
        parts: parts ? literalsOf(checker, parts.symbol) : [],
      };
      result.push({ path: entry.dir ? `${entry.dir}/${name}` : name, doc });
    }
  }
  return result.sort((a, b) => a.path.localeCompare(b.path));
}

// Os `.tsx` de uma pasta, fora stories, testes, exemplos e fixtures.
function sourceFiles(dir) {
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile() && item.name.endsWith(".tsx"))
    .map((item) => path.join(item.parentPath, item.name))
    .filter((file) => !/\.(stories|test|fixture|fixtures)\.|-examples\./.test(path.basename(file)));
}

/** Grava cada `ApiDoc` e o índice (`index.json`) em cada pasta de saída, do zero. */
export function writeApi(docs, outDirs) {
  const index = {
    components: docs.filter((item) => !item.path.includes("/")).map((item) => item.path),
    primitives: docs
      .filter((item) => item.path.startsWith("primitives/"))
      .map((item) => item.doc.name),
  };
  for (const outDir of outDirs) {
    fs.rmSync(outDir, { recursive: true, force: true });
    for (const item of docs) {
      const file = path.join(outDir, `${item.path}.json`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, `${JSON.stringify(item.doc, null, 2)}\n`);
    }
    fs.writeFileSync(path.join(outDir, "index.json"), `${JSON.stringify(index, null, 2)}\n`);
  }
}

function main() {
  const started = performance.now();
  const appDir = path.resolve(import.meta.dirname, "..");
  const srcDir = path.resolve(appDir, "../../packages/reactify/src");
  const docs = extractApi({
    files: [
      ...sourceFiles(path.join(srcDir, "components")),
      ...sourceFiles(path.join(srcDir, "primitives")),
    ],
    entries: [
      { index: path.join(srcDir, "index.ts"), import: "@geminexus/reactify", dir: "" },
      {
        index: path.join(srcDir, "primitives/index.ts"),
        import: "@geminexus/reactify/primitives",
        dir: "primitives",
      },
    ],
  });
  writeApi(docs, [path.join(appDir, "generated/api"), path.join(appDir, "public/api")]);
  const seconds = ((performance.now() - started) / 1000).toFixed(1);
  console.log(`build-api: ${docs.length} peças em ${seconds}s`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
