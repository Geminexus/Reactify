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
//
// O tipo da prop é o que o autor escreveu (`KitVariant`, `ClassNames<ButtonPart>`)
// quando todo nome nele é público; senão, o que o TS resolve. Cada tipo
// exportado pelo kit citado na API entra no dicionário (`types/<Nome>.json`,
// servido em `/api/types/<Nome>.json`), com a definição. Os trechos de código
// (tipo, padrão, uso) saem realçados pelo shiki, com o tema dos blocos de
// código do site, em tokens com a cor clara e a escura; o nome de um tipo do
// dicionário ganha `ref`, que o site transforma em link.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import docgen from "react-docgen-typescript";
import ts from "typescript";

import { breakUnion, cleanType, splitTopLevel } from "../app/api/type-format.ts";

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

// O inicializador de `name` num padrão de desestruturação, ou `undefined`.
function initializerIn(pattern, name) {
  for (const element of pattern.elements) {
    const key = (element.propertyName ?? element.name).getText();
    if (key === name && element.initializer) return element.initializer;
  }
  return undefined;
}

// `const { … } = useKitDefaults(…)`: a peça que lê os padrões do kit e
// escreve o padrão dela na desestruturação do retorno.
function isKitDefaultsBinding(node) {
  return (
    ts.isVariableDeclaration(node) &&
    ts.isObjectBindingPattern(node.name) &&
    node.initializer !== undefined &&
    ts.isCallExpression(node.initializer) &&
    node.initializer.expression.getText() === "useKitDefaults"
  );
}

// O padrão escrito no código, como texto do código (o literal de string com
// as aspas, que o docgen tira): o inicializador da prop na desestruturação do
// 1º parâmetro do componente ou, sem ele, na do retorno do `useKitDefaults`
// no corpo. `undefined` sem inicializador.
function codeDefaultOf(symbol, name) {
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  let found;
  let parameterSeen = false;
  const visit = (node) => {
    if (found !== undefined) return;
    if (ts.isParameter(node)) {
      // Só o 1º parâmetro desestruturado conta; tipos e padrões de dentro dele não.
      if (!parameterSeen && ts.isObjectBindingPattern(node.name)) {
        found = initializerIn(node.name, name);
      }
      parameterSeen = true;
      return;
    }
    if (isKitDefaultsBinding(node)) {
      found = initializerIn(node.name, name);
      return;
    }
    // Uma função de dentro do componente tem os próprios parâmetros.
    if (parameterSeen && ts.isFunctionLike(node)) return;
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

// O símbolo final de um export (sem os apelidos de `export { X } from`).
function aliasedOf(checker, symbol) {
  return symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
}

/**
 * A peça que uma constante só renomeia (`export const Card = ShadcnCard`) ou
 * ajusta por classe (`export const Input = withClasses(ShadcnInput, "…")`):
 * a camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/`). As props e
 * os padrões vêm do código da cópia; o TSDoc, da constante.
 */
function renamedComponentOf(checker, symbol) {
  const declaration = symbol.valueDeclaration;
  if (!declaration || !ts.isVariableDeclaration(declaration)) return undefined;
  let source = declaration.initializer;
  if (
    source &&
    ts.isCallExpression(source) &&
    ts.isIdentifier(source.expression) &&
    source.expression.text === "withClasses"
  ) {
    source = source.arguments[0];
  }
  if (!source || !ts.isIdentifier(source)) return undefined;
  const inner = checker.getSymbolAtLocation(source);
  const target = inner && aliasedOf(checker, inner);
  return target?.declarations?.[0] ? target : undefined;
}

// As exportações de um índice: nome → { símbolo final, arquivo da declaração
// e, na constante que só renomeia, o símbolo dela, dono do TSDoc }.
function exportsOf(checker, program, indexFile) {
  const source = program.getSourceFile(indexFile);
  if (!source) throw new Error(`build-api: índice não encontrado: ${indexFile}`);
  const moduleSymbol = checker.getSymbolAtLocation(source);
  const result = new Map();
  for (const symbol of moduleSymbol ? checker.getExportsOfModule(moduleSymbol) : []) {
    const exported = aliasedOf(checker, symbol);
    const renamed = renamedComponentOf(checker, exported);
    const target = renamed ?? exported;
    const declaration = target.declarations?.[0];
    if (!declaration) continue;
    result.set(symbol.name, {
      symbol: target,
      file: path.resolve(declaration.getSourceFile().fileName),
      ...(renamed ? { docSymbol: exported } : {}),
    });
  }
  return result;
}

// O TSDoc de uma declaração de valor (na constante, o do `const` inteiro).
function valueDescription(symbol) {
  const declaration = symbol?.valueDeclaration;
  if (!declaration) return "";
  const jsDoc = ts
    .getJSDocCommentsAndTags(declaration)
    .filter((node) => ts.isJSDoc(node))
    .at(-1);
  return jsDoc ? (ts.getTextOfJSDocComment(jsDoc.comment) ?? "").trim() : "";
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

// O valor literal de um nó do `<nome>States`: string, lista de strings ou
// objeto delas. Outra expressão (identificador, chamada, espalhamento) quebra
// o build com o nome da lista: o contrato é lido do fonte, sem rodá-lo.
function literalOf(node, where) {
  while (
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isParenthesizedExpression(node)
  ) {
    node = node.expression;
  }
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isArrayLiteralExpression(node)) {
    return node.elements.map((element) => literalOf(element, where));
  }
  if (ts.isObjectLiteralExpression(node)) {
    return Object.fromEntries(
      node.properties.map((property) => {
        if (!ts.isPropertyAssignment(property)) {
          throw new Error(`build-api: ${where} precisa ser literal (sem espalhamento nem atalho).`);
        }
        return [property.name.getText(), literalOf(property.initializer, where)];
      }),
    );
  }
  throw new Error(`build-api: ${where} precisa ser literal; achei "${node.getText()}".`);
}

// O `<nome>States` (`StateAttribute[]`) como o autor o escreveu, do
// inicializador da constante: `{ part, attr, values?, when }`, nessa ordem.
function statesOf(symbol, where) {
  const declaration = symbol.valueDeclaration;
  if (!declaration || !ts.isVariableDeclaration(declaration) || !declaration.initializer) {
    throw new Error(`build-api: ${where} precisa ser uma constante com a lista.`);
  }
  const list = literalOf(declaration.initializer, where);
  if (!Array.isArray(list)) throw new Error(`build-api: ${where} precisa ser uma lista.`);
  return list.map(({ part, attr, values, when }) => ({
    part,
    attr,
    ...(values === undefined ? {} : { values }),
    when,
  }));
}

// Os nomes que a peça tenta, do mais próprio ao da família: `TextField` →
// `textField`, `field`. A família vale só quando as partes dela batem.
function familyNames(name) {
  const words = name.match(/[A-Z][a-z0-9]*/g) ?? [name];
  return words.map((_, at) => {
    const rest = words.slice(at).join("");
    return `${rest[0].toLowerCase()}${rest.slice(1)}`;
  });
}

// Os estados da peça: os do `<nome>States` dela ou, sem ele, os da família
// (`fieldStates` para o `TextField`), quando a peça tem todas as partes da
// família (`<família>Parts`): o nome sozinho não basta (`ToastCard` não é um
// `Card`).
function componentStates(checker, exported, name, parts) {
  const [own, ...family] = familyNames(name);
  const ownList = exported.get(`${own}States`);
  if (ownList) return checkedStates(ownList.symbol, `${own}States`, name, parts);
  for (const base of family) {
    const list = exported.get(`${base}States`);
    if (!list) continue;
    const familyParts = exported.get(`${base}Parts`);
    // Sem a lista de partes, não dá para saber se a peça é da família.
    if (!familyParts) {
      throw new Error(
        `build-api: ${base}States existe, mas ${base}Parts não: exporte ${base}Parts para ${name} herdar os estados (ou dê a ${name} um ${own}States).`,
      );
    }
    const required = literalsOf(checker, familyParts.symbol);
    // A lista vazia (peça só de raiz, como o `Text`) não diz quem é da família:
    // sem isso, o `TruncatedText` herdaria os estados do `Text` só pelo nome.
    return required.length > 0 && required.every((part) => parts.includes(part))
      ? checkedStates(list.symbol, `${base}States`, name, parts)
      : [];
  }
  return [];
}

// Os estados de uma lista, com toda parte citada sendo `root` ou uma parte
// de `classNames` da peça: a que falta sumiria da aba Partes sem aviso.
function checkedStates(symbol, where, name, parts) {
  const states = statesOf(symbol, where);
  for (const state of states) {
    for (const part of [state.part].flat()) {
      if (part !== "root" && !parts.includes(part)) {
        throw new Error(
          `build-api: ${where} cita a parte "${part}" (${state.attr}), que ${name} não tem em classNames. Use "root" ou uma de: ${parts.join(", ") || "(nenhuma)"}.`,
        );
      }
    }
  }
  return states;
}

// Aceita breakpoint em toda peça, além das props do `<nome>ResponsiveProps`:
// a prop com o tipo declarado `HideValue` (o `hide` de `KitCommonProps`).
// Pelo tipo, não pelo nome: um `hide` só booleano não aceita breakpoint.
const responsiveTypes = new Set(["HideValue"]);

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

// O tipo de cada slot (a função que troca a parte), pelo nome, na ordem das
// chaves de `slots`.
function slotTypesOf(checker, propsType) {
  const names = keysOf(checker, propsType, "slots");
  if (names.length === 0) return {};
  const slots = checker.getNonNullableType(checker.getTypeOfSymbol(propsType.getProperty("slots")));
  return Object.fromEntries(
    names.map((name) => [
      name,
      cleanType(
        checker.typeToString(
          checker.getNonNullableType(checker.getTypeOfSymbol(slots.getProperty(name))),
          undefined,
          ts.TypeFormatFlags.NoTruncation,
        ),
      ),
    ]),
  );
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

// A descrição da peça. Quando o nome é também um tipo (o `KitDefaults` é a
// função e o tipo dos padrões), o docgen junta o TSDoc dos dois: vale só o da
// função (vazio quando ela não tem TSDoc: o do tipo não descreve a peça).
function componentDescription(symbol, fallback) {
  if (!(symbol.flags & (ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Interface))) return fallback;
  const declaration = symbol.valueDeclaration;
  const jsDoc = declaration
    ? ts
        .getJSDocCommentsAndTags(declaration)
        .filter((node) => ts.isJSDoc(node))
        .at(-1)
    : undefined;
  return jsDoc ? (ts.getTextOfJSDocComment(jsDoc.comment) ?? "").trim() : "";
}

// A peça tem `@internal` no TSDoc (a tag fica fora da descrição).
function isInternal(checker, symbol) {
  const own = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  return own.getJsDocTags(checker).some((tag) => tag.name === "internal");
}

// ── tipos públicos ─────────────────────────────────────────────────────────

// Os tipos (alias e interface) que os índices exportam e que o kit declara,
// pelo nome, com o import do primeiro índice que os exporta (a raiz vence).
function publicTypesOf(checker, program, entries) {
  const result = new Map();
  for (const entry of entries) {
    for (const [name, target] of exportsOf(checker, program, entry.index)) {
      if (result.has(name)) continue;
      if (!(target.symbol.flags & (ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Interface))) continue;
      if (packageOf(target.file) !== undefined) continue;
      result.set(name, { symbol: target.symbol, import: entry.import });
      publicImport.set(target.symbol, entry.import);
    }
  }
  return result;
}

const printer = ts.createPrinter({ removeComments: true });
// O nó que o checker monta (`typeToTypeNode`) não tem arquivo.
const noSource = ts.createSourceFile("print.ts", "", ts.ScriptTarget.Latest);
const sourceOf = (node) => (node.pos >= 0 ? node.getSourceFile() : noSource);

// O texto de um nó numa linha, como o printer do TS escreve.
function oneLine(node) {
  return printer
    .printNode(ts.EmitHint.Unspecified, node, sourceOf(node))
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * O registro dos tipos do kit (alias e interface do fonte): cada símbolo
 * ganha uma chave estável, que é o nome do JSON e da página. O tipo público
 * fica com o nome (`ColSpan`); outro tipo do kit com o mesmo nome ganha o
 * nome com o caminho do módulo a partir de `root`, sem extensão
 * (`ColSpan-components-form-field-types`): dois arquivos de mesmo nome em
 * pastas diferentes não colidem. A citação liga pelo símbolo, nunca só pelo
 * nome.
 */
function createTypeRegistry(checker, program, publicTypes, root) {
  const byName = new Map();
  for (const source of program.getSourceFiles()) {
    if (source.isDeclarationFile || packageOf(source.fileName) !== undefined) continue;
    for (const statement of source.statements) {
      if (!ts.isTypeAliasDeclaration(statement) && !ts.isInterfaceDeclaration(statement)) continue;
      const symbol = checker.getSymbolAtLocation(statement.name);
      if (!symbol) continue;
      const list = byName.get(symbol.name) ?? [];
      if (!list.includes(symbol)) list.push(symbol);
      byName.set(symbol.name, list);
    }
  }
  const keys = new Map();
  const symbols = new Map();
  const isPublic = (symbol) => publicTypes.get(symbol.name)?.symbol === symbol;

  function keyOf(symbol) {
    let key = keys.get(symbol);
    if (key) return key;
    const shared = (byName.get(symbol.name) ?? []).length > 1 || publicTypes.has(symbol.name);
    if (isPublic(symbol) || !shared) key = symbol.name;
    else {
      const module = path
        .relative(root, symbol.declarations[0].getSourceFile().fileName)
        .replace(/\.[^./\\]+$/, "")
        .replace(/[\\/.]+/g, "-");
      key = `${symbol.name}-${module}`;
    }
    // Uma chave, um símbolo: colisão seria uma citação abrindo outro tipo.
    if (symbols.has(key) && symbols.get(key) !== symbol) {
      throw new Error(`build-api: dois tipos com a chave "${key}".`);
    }
    keys.set(symbol, key);
    symbols.set(key, symbol);
    return key;
  }

  // O símbolo do kit que uma referência (`Foo`, `ns.Foo`, `extends Foo`) cita.
  function resolve(reference) {
    let target = checker.getSymbolAtLocation(reference);
    if (target && target.flags & ts.SymbolFlags.Alias) target = checker.getAliasedSymbol(target);
    const declaration = target?.declarations?.[0];
    if (!declaration || !(target.flags & (ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Interface))) {
      return undefined;
    }
    return packageOf(declaration.getSourceFile().fileName) === undefined ? target : undefined;
  }

  return {
    keyOf,
    isPublic,
    symbolOf: (key) => symbols.get(key),
    resolve,
    /** Os tipos do kit que os nós citam: nome escrito → chave. */
    refsOfNodes(nodes) {
      const refs = new Map();
      const visit = (node) => {
        const reference = ts.isTypeReferenceNode(node)
          ? node.typeName
          : ts.isExpressionWithTypeArguments(node)
            ? node.expression
            : undefined;
        if (reference) {
          const symbol = resolve(reference);
          const written = ts.isQualifiedName(reference) ? reference.right : reference;
          if (symbol) refs.set(written.getText(), keyOf(symbol));
        }
        ts.forEachChild(node, visit);
      };
      for (const node of nodes) visit(node);
      return refs;
    },
    /**
     * As citações de um texto sem nó (o tipo que o TS resolve, o slot): só o
     * nome que um único tipo do kit tem liga; o nome repetido fica sem link.
     */
    refsOfText(code) {
      const refs = new Map();
      for (const word of refsIn(code, byName)) {
        const list = byName.get(word);
        if (list.length === 1) refs.set(word, keyOf(list[0]));
      }
      return refs;
    },
  };
}

// O nó de tipo só cita nomes que o leitor consegue abrir: os do `node_modules`
// e os tipos públicos do kit (pelo símbolo: um tipo interno de mesmo nome não
// conta). Parâmetro de tipo (`T`), tipo interno do kit e `typeof` de um valor
// não contam: aí vale o tipo que o TS resolve.
function citesOnlyPublic(checker, node, registry) {
  let ok = true;
  const visit = (child) => {
    if (!ok) return;
    // `DialogProps["mobile"]` não diz nada sem abrir outra peça: vale o resolvido.
    if (ts.isTypeQueryNode(child) || ts.isIndexedAccessTypeNode(child)) {
      ok = false;
      return;
    }
    if (ts.isTypeReferenceNode(child)) {
      const symbol = checker.getSymbolAtLocation(child.typeName);
      if (!symbol || symbol.flags & ts.SymbolFlags.TypeParameter) ok = false;
      else {
        const own = registry.resolve(child.typeName);
        const target =
          symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
        const declaration = target.declarations?.[0];
        // Tipo do kit: só o público abre. Outro nome do kit (classe, enum) também não.
        if (own) ok = registry.isPublic(own);
        else if (declaration && packageOf(declaration.getSourceFile().fileName) === undefined) {
          ok = false;
        }
      }
    }
    ts.forEachChild(child, visit);
  };
  visit(node);
  return ok;
}

// Dois tipos com os mesmos membros de união, em qualquer ordem e sem contar
// `null` e `undefined` (a diferença só neles não acrescenta nada).
function sameMembers(a, b) {
  const sorted = (type) =>
    splitTopLevel(type)
      .filter((member) => member !== "null" && member !== "undefined")
      .sort()
      .join(" | ");
  return sorted(a) === sorted(b);
}

// O tipo como o TS o resolve, com o alias de fora aberto (`KitVariant` vira a
// união dos valores): o que o agente lê sem seguir o link do tipo.
//
// Tira só o `undefined` da prop opcional: o `null` que o autor escreveu fica
// (é o valor de limpar o campo). Os membros saem na ordem em que aparecem em
// `order` (o texto do autor: o tipo escrito e a definição dos tipos citados);
// o TS os guarda na ordem em que criou cada literal. `undefined` quando o
// resolvido cita um parâmetro de tipo (`V`): diria menos que o tipo escrito.
function resolvedTypeOf(checker, propsType, name, order) {
  const property = propsType?.getProperty(name);
  if (!property) return undefined;
  const full = checker.getTypeOfSymbol(property);
  const defined = checker.getNonNullableType(full);
  if (mentionsTypeParameter(checker, defined, new Set())) return undefined;
  const members = (full.isUnion() ? full.types : [full]).map((member) => member.flags);
  const hasNull = members.some((flags) => flags & ts.TypeFlags.Null);
  const text = cleanType(
    checker.typeToString(
      defined,
      undefined,
      ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias,
    ),
  );
  const rank = (member) => {
    const at = order.indexOf(member);
    return at === -1 ? Number.MAX_SAFE_INTEGER : at;
  };
  const sorted = splitTopLevel(text).sort((a, b) => rank(a) - rank(b));
  return cleanType([...sorted, ...(hasNull ? ["null"] : [])].join(" | "));
}

// O tipo cita um parâmetro de tipo: direto, num argumento (`V[]`, ou o
// argumento de um alias, como `output<S>` do zod), em `keyof T`, num acesso
// indexado, num tipo condicional (as partes dele) ou na assinatura de uma
// função (`(item: T) => …`).
function mentionsTypeParameter(checker, type, seen) {
  if (!type || seen.has(type)) return false;
  seen.add(type);
  const visit = (inner) => mentionsTypeParameter(checker, inner, seen);
  if (type.flags & ts.TypeFlags.TypeParameter) return true;
  if (type.aliasTypeArguments?.some(visit)) return true;
  if (type.flags & ts.TypeFlags.Conditional) {
    return [type.checkType, type.extendsType].some(visit);
  }
  if (type.isUnionOrIntersection()) return type.types.some(visit);
  if (type.flags & ts.TypeFlags.Index) return visit(type.type);
  if (type.flags & ts.TypeFlags.IndexedAccess)
    return visit(type.objectType) || visit(type.indexType);
  if (type.flags & ts.TypeFlags.Object) {
    if (type.objectFlags & ts.ObjectFlags.Reference && checker.getTypeArguments(type).some(visit)) {
      return true;
    }
    const signatures = checker
      .getSignaturesOfType(type, ts.SignatureKind.Call)
      .some(
        (signature) =>
          signature.parameters.some((parameter) => visit(checker.getTypeOfSymbol(parameter))) ||
          visit(signature.getReturnType()),
      );
    // Objeto anônimo (o alias aberto): os tipos dos membros.
    return (
      signatures ||
      (!(type.objectFlags & ts.ObjectFlags.Reference) &&
        checker.getPropertiesOfType(type).some((member) => visit(checker.getTypeOfSymbol(member))))
    );
  }
  return false;
}

// O tipo de uma prop como o autor o escreveu (com os tipos do kit que ele
// cita), ou `undefined` quando ele cita algo que o leitor não abre. No
// overload de props, o `never` do membro que proíbe a prop não conta; se
// sobram escritas diferentes (`range: true` e `range?: false`), vale o tipo
// que o TS resolve (`boolean`).
function declaredTypeOf(checker, propsType, name, registry) {
  const own = (propsType?.getProperty(name)?.declarations ?? []).filter((item) =>
    isOwnDeclaration(item.getSourceFile().fileName),
  );
  // Assinatura de método (`loadOption?(value): …`): o `type` dela é o retorno.
  if (own.some((item) => !ts.isPropertySignature(item) && !ts.isPropertyDeclaration(item))) {
    return undefined;
  }
  const nodes = own
    .filter((item) => item.type)
    .map((item) => item.type)
    .filter((node) => node.kind !== ts.SyntaxKind.NeverKeyword);
  if (nodes.length === 0) return undefined;
  if (!nodes.every((node) => citesOnlyPublic(checker, node, registry))) return undefined;
  // A função vai entre parênteses: o `|` do retorno (`() => string | void`)
  // não é do primeiro nível; o `cleanType` tira os parênteses que sobram.
  const texts = new Set(
    nodes.map((node) =>
      ts.isFunctionTypeNode(node) || ts.isConstructorTypeNode(node)
        ? `(${oneLine(node)})`
        : oneLine(node),
    ),
  );
  if (texts.size !== 1) return undefined;
  return { text: cleanType([...texts][0]), refs: registry.refsOfNodes(nodes) };
}

// Os nomes de `names` (um `Set` ou as chaves de um `Map`) citados num trecho
// de código, fora das strings e dos comentários.
function refsIn(code, names) {
  // Uma expressão só: o que começa primeiro (comentário ou string) vence.
  const bare = code.replace(
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g,
    " ",
  );
  return [...new Set(bare.match(/[A-Za-z_$][\w$]*/g) ?? [])].filter((word) => names.has(word));
}

/** Largura a partir da qual a união da definição vai um membro por linha. */
const definitionWidth = 72;

// A definição de um tipo do kit, como texto de várias linhas, e os tipos do
// kit que ela cita (nome escrito → chave). Em geral é o fonte, com o TSDoc de
// cada membro. A do alias opaco (`typeof`, acesso indexado, `keyof`) sai
// expandida pelo checker: `type KitVariant = "flat" | …`, não
// `(typeof kitVariants)[number]`; aí só liga o nome que um tipo só do kit tem.
function definitionOf(checker, symbol, registry) {
  const declaration = symbol.declarations[0];
  const opaque = ts.isTypeAliasDeclaration(declaration) && isOpaque(declaration.type);
  if (!opaque) {
    // O texto do fonte, sem o TSDoc da própria declaração (vai em `description`).
    const text = declaration
      .getText()
      .replace(/^(export |declare )+/, "")
      .replace(/^\s*\/\*\*[\s\S]*?\*\/\s*/, "");
    const refs = registry.refsOfNodes([declaration]);
    refs.delete(symbol.name);
    return { text, refs };
  }
  const text = expandedDefinition(checker, symbol, declaration);
  const refs = registry.refsOfText(text);
  refs.delete(symbol.name);
  return { text, refs };
}

// O alias que só diz o que é depois de resolvido.
function isOpaque(node) {
  let opaque = false;
  const visit = (child) => {
    if (
      ts.isTypeQueryNode(child) ||
      ts.isIndexedAccessTypeNode(child) ||
      (ts.isTypeOperatorNode(child) && child.operator === ts.SyntaxKind.KeyOfKeyword)
    ) {
      opaque = true;
    }
    if (!opaque) ts.forEachChild(child, visit);
  };
  visit(node);
  return opaque;
}

// O alias opaco como o checker o resolve; a união longa, um membro por linha.
function expandedDefinition(checker, symbol, declaration) {
  const params = declaration.typeParameters
    ? `<${declaration.typeParameters.map(oneLine).join(", ")}>`
    : "";
  const body = checker.typeToTypeNode(
    checker.getDeclaredTypeOfSymbol(symbol),
    declaration,
    ts.NodeBuilderFlags.NoTruncation |
      ts.NodeBuilderFlags.InTypeAlias |
      ts.NodeBuilderFlags.MultilineObjectLiterals,
  );
  const head = `type ${symbol.name}${params} =`;
  if (ts.isUnionTypeNode(body)) {
    const members = body.types.map(oneLine);
    const line = `${head} ${members.join(" | ")};`;
    if (line.length <= definitionWidth) return line;
    return `${head}\n${members.map((member) => `  | ${member}`).join("\n")};`;
  }
  return `${head} ${print(body)};`;
}

// O nó em várias linhas, com recuo de 2 espaços (o printer usa 4).
function print(node) {
  return printer
    .printNode(ts.EmitHint.Unspecified, node, sourceOf(node))
    .replace(/^((?: {4})+)/gm, (indent) => " ".repeat(indent.length / 2));
}

// A descrição do TSDoc de um símbolo (sem as tags).
function descriptionOf(checker, symbol) {
  return ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
}

/**
 * O dicionário dos tipos públicos citados na API: os citados pelas peças e,
 * de um em um, os citados pela definição de outro tipo. Cada um com a
 * definição, o TSDoc, o import, as peças que o citam (e em quais props) e os
 * tipos que o citam.
 */
function collectTypes(checker, registry, docs) {
  const usedIn = new Map();
  const usedByTypes = new Map();
  const queue = [];
  const reach = (key) => {
    if (usedIn.has(key)) return;
    usedIn.set(key, []);
    usedByTypes.set(key, []);
    queue.push(key);
  };
  for (const { path: docPath, doc } of docs) {
    const members = new Map();
    for (const [member, refs] of citationsOf(doc)) {
      for (const key of refs.values()) {
        reach(key);
        members.set(key, [...(members.get(key) ?? []), member]);
      }
    }
    doc.types = [...members.keys()].sort();
    for (const [key, list] of members) {
      usedIn.get(key).push({ path: docPath, members: [...new Set(list)] });
    }
  }
  const result = [];
  while (queue.length > 0) {
    const key = queue.shift();
    const symbol = registry.symbolOf(key);
    // O tipo do kit que a definição cita sem que o índice o exporte (a
    // `ActionBase` do `ActionConfig`) entra também, sem import: sem ele, o
    // leitor não sabe o que o tipo público tem.
    const { text: definition, refs } = definitionOf(checker, symbol, registry);
    for (const other of new Set(refs.values())) {
      if (other === key) continue;
      reach(other);
      usedByTypes.get(other).push(key);
    }
    const from = registry.isPublic(symbol) ? publicImport.get(symbol) : undefined;
    const item = {
      id: key,
      name: symbol.name,
      kind: symbol.flags & ts.SymbolFlags.Interface ? "interface" : "type",
      ...(from === undefined ? { internal: true } : { import: from }),
      description: descriptionOf(checker, symbol),
      definition,
      // Os tipos que a definição cita, pela chave: o JSON público vai sem os
      // tokens, e o nome escrito (`ColSpan`) não diz qual dos homônimos é.
      types: [...new Set(refs.values())].filter((other) => other !== key).sort(),
      usedIn: usedIn.get(key),
      usedByTypes: usedByTypes.get(key),
    };
    citations.set(item, refs);
    result.push(item);
  }
  for (const item of result) item.usedByTypes.sort();
  return result.sort((a, b) => a.id.localeCompare(b.id));
}

// O que cada trecho de código cita, fora do JSON: trecho → (nome escrito →
// chave do tipo). Preenchido na extração, lido pelo realce.
const citations = new WeakMap();
// O import de cada tipo público, pelo símbolo.
const publicImport = new WeakMap();

// Os trechos de uma peça que citam tipos, com a prop (ou o slot) de onde
// vêm e as citações de cada um.
function citationsOf(doc) {
  const byCode = citations.get(doc) ?? new Map();
  return [
    ...doc.props.map((prop) => [prop.name, byCode.get(prop.type)]),
    ...doc.events.map((event) => [event.name, byCode.get(event.type)]),
    ...Object.entries(doc.slotTypes ?? {}).map(([name, type]) => [
      `slots.${name}`,
      byCode.get(type),
    ]),
  ].filter(([, refs]) => refs && refs.size > 0);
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
    // As chaves `never` do `element-exclusive-props` (a prop de `<a>` fechada
    // na forma botão, a de formulário na forma link) não contam como do kit:
    // a prop segue sendo a nativa, fora da tabela como as outras do DOM.
    propFilter: (prop) => {
      const declarations = (prop.declarations ?? []).filter(
        (item) => !item.fileName.endsWith("lib/element-exclusive-props.ts"),
      );
      if (declarations.length === 0) return (prop.declarations ?? []).length === 0;
      return declarations.some((item) => isOwnDeclaration(item.fileName));
    },
  });
  const components = parser.parseWithProgramProvider(files, () => program);
  const publicTypes = publicTypesOf(checker, program, entries);
  // O caminho da chave de um tipo homônimo parte da pasta do 1º índice (o `src` do kit).
  const registry = createTypeRegistry(
    checker,
    program,
    publicTypes,
    path.dirname(path.resolve(entries[0].index)),
  );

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
      const lowerName = `${name[0].toLowerCase()}${name.slice(1)}`;
      const responsiveList = exported.get(`${lowerName}ResponsiveProps`);
      const responsive = new Set(responsiveList ? literalsOf(checker, responsiveList.symbol) : []);
      const props = [];
      const events = [];
      const cited = new Map();
      for (const prop of Object.values(component.props)) {
        const declared = declaredTypeOf(checker, propsType, prop.name, registry);
        const type = declared?.text ?? cleanType(prop.type.raw ?? prop.type.name);
        const refs = declared?.refs ?? registry.refsOfText(type);
        cited.set(type, refs);
        // O tipo resolvido (a união dos valores atrás do alias do kit), só
        // quando o tipo cita um tipo do kit e o resolvido diz outra coisa.
        const order = [
          type,
          ...[...refs.values()].map((key) => registry.symbolOf(key).declarations[0].getText()),
        ].join("\n");
        const resolved =
          refs.size > 0 ? resolvedTypeOf(checker, propsType, prop.name, order) : undefined;
        const resolvedType =
          resolved && !sameMembers(resolved, type) ? { resolvedType: resolved } : {};
        const description = firstDescription(propsType, prop.name) ?? prop.description;
        if (/^on[A-Z]/.test(prop.name)) {
          events.push({ name: prop.name, type, ...resolvedType, description });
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
          ...resolvedType,
          ...(found === undefined ? {} : { default: found }),
          description,
          required: prop.required,
          ...(responsive.has(prop.name) || responsiveTypes.has(declared?.text)
            ? { responsive: true }
            : {}),
        });
      }

      // As partes são as chaves do tipo de `classNames` (vale também para a
      // peça que reusa a lista de outra); `<nome>Parts` só dá a ordem.
      const partsList = exported.get(`${lowerName}Parts`);
      const slotTypes = slotTypesOf(checker, propsType);
      for (const type of Object.values(slotTypes)) cited.set(type, registry.refsOfText(type));
      const parts = ordered(
        keysOf(checker, propsType, "classNames"),
        partsList ? literalsOf(checker, partsList.symbol) : [],
      );
      const doc = {
        name,
        description:
          valueDescription(target.docSymbol) ||
          componentDescription(target.symbol, component.description),
        import: entry.import,
        props,
        events,
        slots: Object.keys(slotTypes),
        ...(Object.keys(slotTypes).length > 0 ? { slotTypes } : {}),
        parts,
        // Os `data-*` estáveis (`<nome>States`, ou os da família).
        states: componentStates(checker, exported, name, parts),
        inherits: inheritsOf(propsType),
        // Exportada pela raiz, mas só o kit a usa (`@internal` no TSDoc): o
        // JSON existe, e as listas para agentes e de "todas as peças" a pulam.
        ...(isInternal(checker, target.symbol) ? { internal: true } : {}),
      };
      citations.set(doc, cited);
      result.push({ path: entry.dir ? `${entry.dir}/${name}` : name, doc });
    }
  }
  const docs = result.sort((a, b) => a.path.localeCompare(b.path));
  return { docs, types: collectTypes(checker, registry, docs) };
}

// ── realce ─────────────────────────────────────────────────────────────────

// O tema dos blocos de código do site: o `defaultCodeTheme` do kit
// (`lib/highlighter.tsx`, que o Node não carrega por ser `.tsx`), AA sobre as
// superfícies do kit nos dois modos.
// Um teste confere que o par segue o do kit.
export const themes = { light: "github-light-high-contrast", dark: "github-dark-default" };

// Os trechos de comentário e de string de um código: neles, nome não é citação.
function quotedRanges(code) {
  const pattern =
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g;
  return [...code.matchAll(pattern)].map((match) => [match.index, match.index + match[0].length]);
}

// O que vem antes do trecho para o shiki o ler no contexto certo; sai dos tokens.
const contexts = { type: "type __ = ", value: "const __ = ", whole: "" };

async function createTokenizer() {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
  ]);
  const shiki = await createHighlighterCore({
    themes: [import(`shiki/themes/${themes.light}.mjs`), import(`shiki/themes/${themes.dark}.mjs`)],
    langs: [import("shiki/langs/typescript.mjs")],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  });
  const cache = new Map();
  /**
   * As linhas de tokens de um trecho (`{ text, light?, dark?, ref? }`). Um
   * nome citado em `refs` (nome escrito → chave do tipo), fora de comentário
   * e de string, vira token próprio com `ref` (a chave).
   */
  return function tokenize(code, context, refs) {
    const key = `${context}\u0000${code}\u0000${JSON.stringify([...refs].sort())}`;
    const cached = cache.get(key);
    if (cached) return cached;
    const prefix = contexts[context];
    const full = `${prefix}${code}`;
    const quoted = quotedRanges(full);
    const isQuoted = (at) => quoted.some(([start, end]) => at >= start && at < end);
    let lineStart = 0;
    const lines = shiki
      .codeToTokens(full, { lang: "typescript", themes, defaultColor: false })
      .tokens.map((line, at) => {
        if (at > 0) lineStart = full.indexOf("\n", lineStart) + 1;
        let offset = lineStart;
        let skip = at === 0 ? prefix.length : 0;
        const tokens = [];
        for (const token of line) {
          let text = token.content;
          let start = offset;
          offset += text.length;
          if (skip > 0) {
            const cut = Math.min(skip, text.length);
            text = text.slice(cut);
            start += cut;
            skip -= cut;
          }
          if (text === "") continue;
          const style = token.htmlStyle ?? {};
          const color =
            text.trim() === ""
              ? {}
              : { light: style["--shiki-light"], dark: style["--shiki-dark"] };
          if (refs.size === 0 || isQuoted(start) || !/[A-Za-z_$]/.test(text)) {
            tokens.push({ text, ...color });
            continue;
          }
          // O nome citado sai do token (que pode trazer pontuação colada)
          // como token próprio, com a mesma cor.
          for (const piece of text.split(/([A-Za-z_$][\w$]*)/)) {
            if (piece === "") continue;
            const ref = refs.get(piece);
            tokens.push({ text: piece, ...color, ...(ref ? { ref } : {}) });
          }
        }
        return tokens;
      });
    cache.set(key, lines);
    return lines;
  };
}

/**
 * Realça a API: cada peça ganha `highlight` (os tokens de cada trecho de
 * código, pelo texto: tipo das props, dos eventos e dos slots, padrão, uso
 * de `slots.x` e de `classNames.x`) e cada tipo do dicionário, `lines` (os
 * tokens da definição). A união longa de um tipo já vem quebrada em linhas.
 */
export async function highlightApi({ docs, types }) {
  const tokenize = await createTokenizer();
  const none = new Map();
  for (const { doc } of docs) {
    const highlight = {};
    const cited = citations.get(doc) ?? none;
    const add = (code, context) => {
      if (highlight[code]) return;
      const refs = context === "type" ? (cited.get(code) ?? none) : none;
      highlight[code] = tokenize(context === "type" ? breakUnion(code) : code, context, refs);
    };
    for (const prop of doc.props) {
      add(prop.type, "type");
      if (prop.default !== undefined) add(prop.default, "value");
    }
    for (const event of doc.events) add(event.type, "type");
    for (const [name, type] of Object.entries(doc.slotTypes ?? {})) {
      add(type, "type");
      add(`slots.${name}`, "value");
    }
    for (const name of doc.parts) add(`classNames.${name}`, "value");
    doc.highlight = highlight;
  }
  // Na definição, o nome do próprio tipo já ficou fora das citações.
  for (const item of types) {
    item.lines = tokenize(item.definition, "whole", citations.get(item) ?? none);
  }
  return { docs, types };
}

// Os `.tsx` de uma pasta, fora stories, testes, exemplos e fixtures.
function sourceFiles(dir) {
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile() && item.name.endsWith(".tsx"))
    .map((item) => path.join(item.parentPath, item.name))
    .filter((file) => !/\.(stories|test|fixture|fixtures)\.|-examples\./.test(path.basename(file)));
}

// Os provedores de `lib/` que têm página e API: os outros arquivos de `lib/`
// são internos ou ficam de fora de propósito (o `ThemeScope`, por ora).
const providerFiles = ["lib/kit-provider.tsx", "lib/kit-defaults.tsx"];

/**
 * Os `.tsx` onde o docgen procura peças: os componentes, os primitivos (e a
 * cópia do shadcn que eles reexportam) e os
 * provedores de `lib/` (`KitProvider`, `KitDefaults`).
 *
 * @param {string} srcDir o `src` do pacote.
 */
export function apiSourceFiles(srcDir) {
  // A cópia do shadcn que os primitivos reexportam: é onde mora o código (e os
  // padrões) da peça. Só vira página pelo índice dos primitivos.
  const vendorDir = path.join(srcDir, "vendor/shadcn");
  return [
    ...sourceFiles(path.join(srcDir, "components")),
    ...sourceFiles(path.join(srcDir, "primitives")),
    ...(fs.existsSync(vendorDir) ? sourceFiles(vendorDir) : []),
    ...providerFiles.map((file) => path.join(srcDir, file)),
  ];
}

// O JSON com recuo, mas cada trecho realçado numa linha só (`highlight` de
// uma peça, `lines` de um tipo): os tokens, um objeto por linha, triplicariam
// o arquivo sem ajudar quem o lê.
export function serialize(content) {
  const compact = new Map();
  const text = JSON.stringify(
    content,
    (key, value) => {
      if (key !== "highlight" && key !== "lines") return value;
      const marker = `\u0000${compact.size}`;
      compact.set(marker, value);
      return marker;
    },
    2,
  );
  return `${text.replace(/^( *)("\w+"): "\\u0000(\d+)"/gm, (_, indent, key, at) => {
    const value = compact.get(`\u0000${at}`);
    if (Array.isArray(value)) return `${indent}${key}: ${JSON.stringify(value)}`;
    const entries = Object.entries(value).map(
      ([code, lines]) => `${indent}  ${JSON.stringify(code)}: ${JSON.stringify(lines)}`,
    );
    if (entries.length === 0) return `${indent}${key}: {}`;
    return `${indent}${key}: {\n${entries.join(",\n")}\n${indent}}`;
  })}\n`;
}

/** Idade a partir da qual uma pasta de troca é sobra de uma execução morta. */
const leftoverAge = 10 * 60 * 1000;

// Apaga as pastas de troca (`api.new-<id>`, `api.old-<id>`) que uma execução
// interrompida antes do `rename` deixou ao lado da pasta de saída. Só as
// velhas: a de outra execução em andamento (o `docs:up` e o build do gate ao
// mesmo tempo) fica.
function removeLeftovers(outDir) {
  const parent = path.dirname(outDir);
  if (!fs.existsSync(parent)) return;
  const pattern = new RegExp(`^${path.basename(outDir)}\\.(new|old)-[\\w-]+$`);
  for (const name of fs.readdirSync(parent)) {
    if (!pattern.test(name)) continue;
    const folder = path.join(parent, name);
    if (Date.now() - fs.statSync(folder).mtimeMs < leftoverAge) continue;
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

// O `ApiDoc` ou o tipo sem os tokens de realce (`highlight`, `lines`).
function withoutTokens(content) {
  const { highlight: _highlight, lines: _lines, ...rest } = content;
  return rest;
}

// Os arquivos de uma pasta (caminho relativo, com `/`), em qualquer fundura.
function listFiles(dir, prefix = "") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const name = `${prefix}${entry.name}`;
    return entry.isDirectory() ? listFiles(path.join(dir, entry.name), `${name}/`) : [name];
  });
}

// A pasta já tem exatamente estes arquivos, com este conteúdo.
function sameOnDisk(dir, expected) {
  if (!fs.existsSync(dir)) return false;
  const present = listFiles(dir);
  if (present.length !== expected.size) return false;
  return present.every(
    (name) => expected.get(name) === fs.readFileSync(path.join(dir, name), "utf8"),
  );
}

/**
 * Grava cada `ApiDoc`, cada tipo do dicionário (`types/<chave>.json`) e o
 * índice (`index.json`) em cada pasta de saída, do zero. Monta a pasta nova
 * ao lado e troca por `rename`: quem lê a pasta ao mesmo tempo (o typecheck,
 * o `docs:up`, o build do e2e no gate em paralelo) vê a versão velha ou a
 * nova inteira, nunca uma pasta pela metade. Com o mesmo conteúdo do disco,
 * não troca nada: o `docs:up` não vê a pasta sumir e voltar, e dois geradores
 * ao mesmo tempo não disputam o `rename`. A pasta de troca que um `kill`
 * deixou some numa execução seguinte (e o `.gitignore` a ignora).
 *
 * Cada saída é uma pasta ou `{ dir, tokens: false }`: a pública vai sem os
 * tokens de realce, que só o site usa (o agente lê o texto, não as cores).
 */
export function writeApi({ docs, types }, outDirs) {
  const index = {
    version: apiVersion,
    components: docs.filter((item) => !item.path.includes("/")).map((item) => item.path),
    primitives: docs
      .filter((item) => item.path.startsWith("primitives/"))
      .map((item) => item.doc.name),
    types: types.map((item) => item.id),
  };
  const files = [
    ...docs.map((item) => [`${item.path}.json`, item.doc]),
    ...types.map((item) => [`types/${item.id}.json`, item]),
  ];
  // Um sufixo por execução: o pid se repete entre containers.
  const run = `${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
  for (const output of outDirs) {
    const { dir: outDir, tokens = true } = typeof output === "string" ? { dir: output } : output;
    removeLeftovers(outDir);
    const expected = new Map([
      ...files.map(([name, content]) => [
        name,
        serialize(tokens ? content : withoutTokens(content)),
      ]),
      ["index.json", `${JSON.stringify(index, null, 2)}\n`],
    ]);
    if (sameOnDisk(outDir, expected)) continue;
    const fresh = `${outDir}.new-${run}`;
    const stale = `${outDir}.old-${run}`;
    fs.mkdirSync(fresh, { recursive: true });
    for (const [name, text] of expected) {
      const file = path.join(fresh, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
    }
    if (fs.existsSync(outDir)) fs.renameSync(outDir, stale);
    fs.renameSync(fresh, outDir);
    fs.rmSync(stale, { recursive: true, force: true });
  }
}

async function main() {
  const started = performance.now();
  const appDir = path.resolve(import.meta.dirname, "..");
  const srcDir = path.resolve(appDir, "../../packages/reactify/src");
  const extracted = extractApi({
    files: apiSourceFiles(srcDir),
    entries: [
      { index: path.join(srcDir, "index.ts"), import: "@geminexus/reactify", dir: "" },
      {
        index: path.join(srcDir, "primitives/index.ts"),
        import: "@geminexus/reactify/primitives",
        dir: "primitives",
      },
    ],
  });
  const api = await highlightApi(extracted);
  writeApi(api, [
    path.join(appDir, "generated/api"),
    { dir: path.join(appDir, "public/api"), tokens: false },
  ]);
  const seconds = ((performance.now() - started) / 1000).toFixed(1);
  console.log(`build-api: ${api.docs.length} peças e ${api.types.length} tipos em ${seconds}s`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
