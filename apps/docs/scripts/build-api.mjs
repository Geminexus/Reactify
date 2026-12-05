// Gera a API de cada peça pública do kit a partir dos tipos: um `ApiDoc` por
// componente (raiz do pacote) e por primitivo (`/primitives`), em
// `generated/api/` (o site lê) e em `public/api/` (o mesmo JSON, servido em
// `/api/<Nome>.json` para agentes). Roda antes do `dev` e do `build`.
//
// O formato está em `app/api/api-doc.ts`. Props vêm do `react-docgen-typescript`
// (só as declaradas no pacote e as variantes do `cva`: as herdadas do DOM e do
// Base UI ficam fora, e o pacote de onde vêm vai em `inherits`); slots, partes
// e a descrição de prop com overload, do checker do TypeScript. O tipo sai
// numa linha (`cleanType`, de `app/api/type-format.ts`, que o Node carrega sem
// build); a quebra da união longa é da tabela do site.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import docgen from "react-docgen-typescript";
import ts from "typescript";

import { cleanType, splitTopLevel } from "../app/api/type-format.ts";

const compilerOptions = {
  jsx: ts.JsxEmit.ReactJSX,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ES2022,
  strict: true,
  skipLibCheck: true,
  noEmit: true,
};

/** Versão do formato do JSON (`ApiDoc` e `index.json`); muda quando o formato quebra. */
export const apiVersion = 1;

// O pacote npm de um arquivo do `node_modules` (`@base-ui/react`, `react`
// para os tipos `@types/react`); `undefined` para o fonte do kit.
function packageOf(fileName) {
  const parts = fileName.split(/[\\/]/);
  const at = parts.lastIndexOf("node_modules");
  if (at === -1) return undefined;
  const name = parts[at + 1]?.startsWith("@") ? `${parts[at + 1]}/${parts[at + 2]}` : parts[at + 1];
  return name?.startsWith("@types/") ? name.slice("@types/".length) : name;
}

// Pacotes cujas props são API do kit: as variantes do `cva` (`VariantProps`)
// que os primitivos declaram.
const ownPackages = new Set(["class-variance-authority"]);

// Prop declarada no pacote: no fonte do kit ou num tipo do `cva`. DOM, React
// e Base UI ficam fora. O docgen grava o caminho relativo a um ancestral do
// `cwd`, por isso a regra olha o `node_modules`, não a pasta.
function isOwnDeclaration(fileName) {
  const owner = packageOf(fileName);
  return owner === undefined || ownPackages.has(owner);
}

/**
 * O padrão escrito no TSDoc: `Padrão: \`x\`` (ou `Padrão \`x\``) com um só
 * trecho de código, seguido do fim da frase. Prosa ("Padrão: `end` em
 * `number`…", "Padrão: o `saved` das mensagens") não conta.
 */
export function tsdocDefault(description) {
  return /Padrão:?\s*`([^`]+)`(?=\s*(?:[.;()]|$))/.exec(description)?.[1];
}

/**
 * O padrão na forma do JSON: literal de JS (string sempre com aspas duplas,
 * número, booleano, `null`, objeto ou array literal). Expressão interna
 * (`messages.x`, chamada, identificador) vira `undefined`.
 *
 * A palavra solta só vira string quando é um literal da união do tipo (o
 * TSDoc escreve `outlined` por `"outlined"`); fora disso é um identificador,
 * mesmo que a prop aceite `string`.
 *
 * @param {string} raw o padrão como o TSDoc o escreve, ou o texto do código.
 * @param {{ literals: Set<string> }} type os literais que o tipo da prop aceita.
 */
export function normalizeDefault(raw, type) {
  const value = String(raw).trim();
  if (/^(true|false|null|undefined|-?\d+(\.\d+)?)$/.test(value)) return value;
  const quoted = /^(["'])(.*)\1$/s.exec(value);
  if (quoted) return JSON.stringify(quoted[2]);
  if (type.literals.has(JSON.stringify(value))) return JSON.stringify(value);
  if (/^[[{]/.test(value) && !/[A-Za-z_$][\w$]*\s*[.(]/.test(value)) return value;
  return undefined;
}

// Os literais de string que o tipo da prop aceita (também atrás de um alias).
function typeInfo(prop, type) {
  const members = [
    ...splitTopLevel(type),
    ...(prop.type.value ?? []).map((option) => String(option.value)),
  ];
  return { literals: new Set(members.filter((member) => /^"/.test(member))) };
}

// O padrão escrito no código: o inicializador da prop na desestruturação do
// 1º parâmetro do componente, como texto do código (o literal de string com
// as aspas, que o docgen tira). `undefined` sem inicializador.
function codeDefaultOf(symbol, name) {
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  let found;
  const visit = (node) => {
    if (found !== undefined) return;
    if (ts.isParameter(node) && ts.isObjectBindingPattern(node.name)) {
      for (const element of node.name.elements) {
        const key = (element.propertyName ?? element.name).getText();
        if (key === name && element.initializer) found = element.initializer;
      }
      if (found === undefined) found = null;
      return;
    }
    ts.forEachChild(node, visit);
  };
  if (declaration) visit(declaration);
  if (!found) return undefined;
  if (ts.isStringLiteral(found) || ts.isNoSubstitutionTemplateLiteral(found)) {
    return JSON.stringify(found.text);
  }
  return found.getText();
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

// O tipo das props: o do 1º parâmetro da 1ª assinatura do componente.
function propsTypeOf(checker, symbol) {
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  if (!declaration) return undefined;
  const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
  const parameter = type.getCallSignatures()[0]?.parameters[0];
  return parameter ? checker.getTypeOfSymbol(parameter) : undefined;
}

// As chaves do tipo (não nulo) de uma prop do kit: `slots`, `classNames`. A
// prop de mesmo nome que vem de fora (o `classNames` do `react-day-picker`)
// não conta.
function keysOf(checker, propsType, name) {
  const property = propsType?.getProperty(name);
  const declarations = property?.declarations ?? [];
  if (!property || !declarations.some((item) => isOwnDeclaration(item.getSourceFile().fileName))) {
    return [];
  }
  return checker
    .getNonNullableType(checker.getTypeOfSymbol(property))
    .getProperties()
    .map((item) => item.name);
}

// Os pacotes de onde vêm as props repassadas (as que não são do kit).
function inheritsOf(propsType) {
  const packages = new Set();
  for (const property of propsType?.getProperties() ?? []) {
    const owners = (property.declarations ?? []).map((item) =>
      packageOf(item.getSourceFile().fileName),
    );
    if (owners.some((owner) => owner === undefined || ownPackages.has(owner))) continue;
    for (const owner of owners) if (owner) packages.add(owner);
  }
  return [...packages].sort();
}

// A descrição de uma prop declarada em mais de um membro de uma união de
// props (overload): a da primeira declaração, sem colar as outras.
function firstDescription(propsType, name) {
  const declarations = propsType?.getProperty(name)?.declarations ?? [];
  if (declarations.length < 2) return undefined;
  const jsDoc = ts.getJSDocCommentsAndTags(declarations[0]).find((node) => ts.isJSDoc(node));
  return jsDoc ? (ts.getTextOfJSDocComment(jsDoc.comment) ?? "").trim() : undefined;
}

// As partes de `classNames` na ordem de `<nome>Parts`, quando a lista existe.
function ordered(keys, preferred) {
  const rank = (key) => {
    const at = preferred.indexOf(key);
    return at === -1 ? preferred.length : at;
  };
  return [...keys].sort((a, b) => rank(a) - rank(b));
}

// A peça tem `@internal` no TSDoc (a tag fica fora da descrição).
function isInternal(checker, symbol) {
  const own = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  return own.getJsDocTags(checker).some((tag) => tag.name === "internal");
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
    // Os literais da união (também atrás de um alias, como `KitVariant`): o
    // padrão sem aspas do docgen volta a ter aspas quando é um deles.
    shouldExtractValuesFromUnion: true,
    // Prop sem declaração vem de um tipo mapeado sobre um literal do kit (as
    // chaves do `VariantProps` do `cva`): é do pacote. As do DOM, do React e
    // do Base UI sempre têm declaração, no `node_modules`.
    propFilter: (prop) => {
      const declarations = prop.declarations ?? [];
      return (
        declarations.length === 0 || declarations.some((item) => isOwnDeclaration(item.fileName))
      );
    },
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

      const propsType = propsTypeOf(checker, target.symbol);
      const props = [];
      const events = [];
      for (const prop of Object.values(component.props)) {
        const type = cleanType(prop.type.raw ?? prop.type.name);
        const description = firstDescription(propsType, prop.name) ?? prop.description;
        if (/^on[A-Z]/.test(prop.name)) {
          events.push({ name: prop.name, type, description });
          continue;
        }
        // O TSDoc vence (é o que o autor quis dizer); sem ele, o do código,
        // lido do inicializador (o docgen tira as aspas e mistura a string
        // com o identificador); por último o do docgen (`defaultProps`).
        const accepts = typeInfo(prop, type);
        const candidates = [
          tsdocDefault(description),
          codeDefaultOf(target.symbol, prop.name),
          prop.defaultValue?.value,
        ];
        const found = candidates
          .filter((candidate) => candidate !== undefined && candidate !== null)
          .map((candidate) => normalizeDefault(candidate, accepts))
          .find((candidate) => candidate !== undefined);
        props.push({
          name: prop.name,
          type,
          ...(found === undefined ? {} : { default: found }),
          description,
          required: prop.required,
        });
      }

      // As partes são as chaves do tipo de `classNames` (vale também para a
      // peça que reusa a lista de outra); `<nome>Parts` só dá a ordem.
      const partsList = exported.get(`${name[0].toLowerCase()}${name.slice(1)}Parts`);
      const doc = {
        name,
        description: component.description,
        import: entry.import,
        props,
        events,
        slots: keysOf(checker, propsType, "slots"),
        parts: ordered(
          keysOf(checker, propsType, "classNames"),
          partsList ? literalsOf(checker, partsList.symbol) : [],
        ),
        inherits: inheritsOf(propsType),
        // Exportada pela raiz, mas só o kit a usa (`@internal` no TSDoc): o
        // JSON existe, e as listas para agentes e de "todas as peças" a pulam.
        ...(isInternal(checker, target.symbol) ? { internal: true } : {}),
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

/**
 * Grava cada `ApiDoc` e o índice (`index.json`) em cada pasta de saída, do
 * zero. Monta a pasta nova ao lado e troca por `rename`: quem lê a pasta ao
 * mesmo tempo (o typecheck, o `docs:up`, o build do e2e no gate em paralelo)
 * vê a versão velha ou a nova inteira, nunca uma pasta pela metade.
 */
export function writeApi(docs, outDirs) {
  const index = {
    version: apiVersion,
    components: docs.filter((item) => !item.path.includes("/")).map((item) => item.path),
    primitives: docs
      .filter((item) => item.path.startsWith("primitives/"))
      .map((item) => item.doc.name),
  };
  for (const outDir of outDirs) {
    const fresh = `${outDir}.new-${process.pid}`;
    const stale = `${outDir}.old-${process.pid}`;
    fs.rmSync(fresh, { recursive: true, force: true });
    for (const item of docs) {
      const file = path.join(fresh, `${item.path}.json`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, `${JSON.stringify(item.doc, null, 2)}\n`);
    }
    fs.writeFileSync(path.join(fresh, "index.json"), `${JSON.stringify(index, null, 2)}\n`);
    if (fs.existsSync(outDir)) fs.renameSync(outDir, stale);
    fs.renameSync(fresh, outDir);
    fs.rmSync(stale, { recursive: true, force: true });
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
