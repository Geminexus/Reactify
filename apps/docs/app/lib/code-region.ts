// Trecho de código do texto corrido tirado do exemplo real, por região
// marcada, para o texto nunca divergir do código que roda. No exemplo:
//
//   // #region cancelar
//   …código…
//   // #endregion
//
// (dentro de JSX: `{/* #region cancelar */}` e `{/* #endregion */}`). No MDX:
//
//   ```tsx file=examples/receita-detalhe/tela.example.tsx#cancelar
//   ```
//
// A cerca vazia sai preenchida com o trecho, na página e no `.md`; arquivo ou
// região que não existe reprova o build dizendo o que criar.

// `// #region nome` no código, `{/* #region nome */}` no JSX e `/* #region nome */`
// no CSS; o mesmo para o `#endregion`.
const START =
  /^\s*(?:\/\/\s*#region\s+([\w-]+).*|\{\/\*\s*#region\s+([\w-]+).*\*\/\}|\/\*\s*#region\s+([\w-]+).*\*\/)\s*$/;
const END =
  /^\s*(?:\/\/\s*#endregion\b.*|\{\/\*\s*#endregion\b.*\*\/\}|\/\*\s*#endregion\b.*\*\/)\s*$/;

/** A cerca que pede uma região: o caminho dentro de `examples/` e o nome. */
export interface RegionRef {
  /** Dentro de `examples/` (`receita-detalhe/tela.example.tsx`). */
  path: string;
  region: string;
}

/**
 * A região que a `meta` da cerca pede (`file=examples/x/y.example.tsx#nome`),
 * ou `undefined` quando a cerca não pede nenhuma. Caminho fora de
 * `examples/`, ou sem `#nome`, lança dizendo como escrever.
 *
 * @example parseRegionMeta("file=examples/x/tela.example.tsx#cancelar")
 * // { path: "x/tela.example.tsx", region: "cancelar" }
 */
export function parseRegionMeta(meta: string | null | undefined): RegionRef | undefined {
  const value = /(?:^|\s)file=(\S+)/.exec(meta ?? "")?.[1];
  if (value === undefined) return undefined;
  const match = /^examples\/([^#]+)#([\w-]+)$/.exec(value);
  if (!match || match[1].split("/").includes("..")) {
    throw new Error(
      `Cerca de código com file=${value}: escreva file=examples/<pasta>/<arquivo>#<região>, com o caminho dentro de examples/.`,
    );
  }
  return { path: match[1], region: match[2] };
}

/**
 * Os arquivos de `examples/` que as cercas de região do MDX citam, cada um
 * uma vez, na ordem: o MDX depende deles no `make docs:up` (mudar só a região
 * atualiza a página). A cerca mal escrita fica de fora: o build a reprova.
 *
 * @example regionFilesOf("```tsx file=examples/x/tela.example.tsx#a\n```") // ["x/tela.example.tsx"]
 */
export function regionFilesOf(mdx: string): string[] {
  const files = new Set<string>();
  for (const match of mdx.matchAll(/^\s*(?:`{3,}|~{3,})\S*[ \t]+(.+)$/gm)) {
    try {
      const ref = parseRegionMeta(match[1]);
      if (ref) files.add(ref.path);
    } catch {
      // A cerca mal escrita: o `fillCodeRegions` a reprova com a mensagem.
    }
  }
  return [...files];
}

/** O nome da região que a linha abre, ou `undefined`. */
function opens(line: string): string | undefined {
  const match = START.exec(line);
  return match ? (match[1] ?? match[2] ?? match[3]) : undefined;
}

/** O código sem as linhas de marcação de região (para mostrar o arquivo inteiro). */
export function stripRegionMarkers(source: string): string {
  if (!source.includes("#region") && !source.includes("#endregion")) return source;
  return source
    .split("\n")
    .filter((line) => opens(line) === undefined && !END.test(line))
    .join("\n");
}

// Tira o recuo comum das linhas com texto.
function dedent(lines: string[]): string {
  const indents = lines
    .filter((line) => line.trim() !== "")
    .map((line) => /^[ \t]*/.exec(line)?.[0].length ?? 0);
  const cut = indents.length > 0 ? Math.min(...indents) : 0;
  return lines
    .map((line) => line.slice(cut))
    .join("\n")
    .trim();
}

/**
 * O trecho da região `name` em `source`, sem as marcações (as de regiões
 * aninhadas também saem) e sem o recuo comum. Região ausente, repetida ou
 * sem `#endregion` lança com o arquivo e o que fazer.
 *
 * @example regionOf("// #region a\nconst x = 1;\n// #endregion", "a", "x/y.tsx") // "const x = 1;"
 */
export function regionOf(source: string, name: string, file: string): string {
  const lines = source.split("\n");
  const starts = lines.flatMap((line, index) => (opens(line) === name ? [index] : []));
  if (starts.length === 0) {
    throw new Error(
      `A região "${name}" não existe em examples/${file}: marque o trecho com "// #region ${name}" e "// #endregion" (em JSX, {/* #region ${name} */}).`,
    );
  }
  if (starts.length > 1) {
    throw new Error(
      `A região "${name}" aparece ${starts.length} vezes em examples/${file}: use um nome por trecho.`,
    );
  }
  const body: string[] = [];
  let depth = 1;
  for (const line of lines.slice(starts[0] + 1)) {
    if (opens(line) !== undefined) {
      depth += 1;
      continue;
    }
    if (END.test(line)) {
      depth -= 1;
      if (depth === 0) {
        const snippet = dedent(body);
        const problem = regionBalance(snippet);
        if (problem) {
          throw new Error(
            `A região "${name}" em examples/${file} corta o código: ${problem}. Marque um trecho que feche o que abre (a tag, a chave, o parêntese).`,
          );
        }
        return snippet;
      }
      continue;
    }
    body.push(line);
  }
  throw new Error(`A região "${name}" em examples/${file} não fecha: falta "// #endregion".`);
}

/** Um nó do mdast com o que a busca de cercas usa. */
interface CodeNode {
  type: string;
  meta?: string | null;
  value?: string;
  children?: CodeNode[];
}

/**
 * Preenche, na árvore do MDX (mdast), cada cerca que pede uma região
 * (`file=examples/…#nome`) com o trecho do arquivo, e tira a `meta`. `read`
 * devolve o texto de um arquivo pelo caminho dentro de `examples/`, ou
 * `undefined` quando ele não existe (o que lança).
 */
export async function fillCodeRegions(
  tree: CodeNode,
  read: (path: string) => string | undefined | Promise<string | undefined>,
): Promise<void> {
  const pending: CodeNode[] = [];
  const walk = (node: CodeNode) => {
    if (node.type === "code" && parseRegionMeta(node.meta)) pending.push(node);
    for (const child of node.children ?? []) walk(child);
  };
  walk(tree);
  for (const node of pending) {
    const ref = parseRegionMeta(node.meta) as RegionRef;
    const source = await read(ref.path);
    if (source === undefined) {
      throw new Error(`Cerca de código com file=examples/${ref.path}: o arquivo não existe.`);
    }
    if (node.value?.trim()) {
      // O build trocaria o código escrito pelo da região sem ninguém ver.
      throw new Error(
        `A cerca de file=examples/${ref.path}#${ref.region} tem código escrito: deixe-a vazia, o build a preenche com a região.`,
      );
    }
    node.value = regionOf(source, ref.region, ref.path);
    node.meta = null;
  }
}

/**
 * O plugin do remark que faz o `fillCodeRegions` na compilação do MDX.
 *
 * @example remarkPlugins: [[remarkCodeRegion, { read: (p) => readFileSync(join(examplesDir, p), "utf8") }]]
 */
export function remarkCodeRegion(options: {
  read: (path: string) => string | undefined | Promise<string | undefined>;
}) {
  return (tree: CodeNode) => fillCodeRegions(tree, options.read);
}

// O código sem comentários nem textos entre aspas duplas ou crases, que podem
// ter `{`, `<` e `)` soltos. Aspas simples ficam: o prettier do repo usa aspas
// duplas, e o apóstrofo do texto em JSX ("d'água") não abre texto nenhum.
function withoutLiterals(code: string): string {
  return code
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|\s)\/\/.*$/gm, "$1")
    .replace(/"(?:[^"\\\n]|\\.)*"/g, '""')
    .replace(/`(?:[^`\\]|\\.)*`/g, "``");
}

/**
 * O que o trecho deixa aberto ou fecha sem abrir (tag de JSX, chave,
 * parêntese, colchete), em texto; `undefined` quando fecha tudo. Uma região
 * que corta o código no meio sai quebrada na página: o build a reprova.
 *
 * @example regionBalance("<Card>\n  <Button />") // "abre <Card> e não fecha"
 */
export function regionBalance(snippet: string): string | undefined {
  const code = withoutLiterals(snippet);
  const stack: string[] = [];
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  for (let index = 0; index < code.length; index += 1) {
    const char = code[index];
    if (char === "<") {
      const previous = code[index - 1] ?? "";
      // `useState<string>` e `Record<A, B>` são tipos, não tags.
      if (code[index + 1] !== "/" && /[\w$.]/.test(previous)) continue;
      const tag = /^<(\/?)([A-Za-z][\w.]*)?/.exec(code.slice(index));
      if (!tag || (tag[2] === undefined && code[index + 1] !== ">" && tag[1] === "")) continue;
      const name = tag[2] ?? "";
      // Fim da tag: o `>` fora de chaves (`onClick={() => …}` tem `>` dentro).
      let depth = 0;
      let end = index + tag[0].length;
      for (; end < code.length; end += 1) {
        if (code[end] === "{") depth += 1;
        else if (code[end] === "}") depth -= 1;
        else if (code[end] === ">" && depth === 0) break;
      }
      if (end >= code.length) return `abre <${name}> e não fecha`;
      const selfClosing = code[end - 1] === "/";
      if (tag[1] === "/") {
        const open = stack.pop();
        if (open !== `<${name}>`) return `fecha </${name}> sem abrir`;
      } else if (!selfClosing) {
        stack.push(`<${name}>`);
      }
      index = end;
      continue;
    }
    if (char === "(" || char === "[" || char === "{") stack.push(char);
    else if (char === ")" || char === "]" || char === "}") {
      const open = stack.pop();
      if (open !== pairs[char]) return `fecha "${char}" sem abrir`;
    }
  }
  const left = stack.pop();
  return left === undefined
    ? undefined
    : `abre ${left.startsWith("<") ? left : `"${left}"`} e não fecha`;
}
