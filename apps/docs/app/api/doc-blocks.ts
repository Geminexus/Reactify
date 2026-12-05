/** Um bloco do TSDoc: parágrafo (numa linha) ou lista (um item por `- `). */
export type DocBlock = { kind: "paragraph"; text: string } | { kind: "list"; items: string[] };

const join = (lines: string[]) => lines.join(" ").replace(/\s+/g, " ").trim();

/**
 * O TSDoc em blocos: a linha em branco separa parágrafos; dentro de um, a
 * linha que começa com `- ` abre um item de lista, e a linha seguinte sem
 * `- ` continua o item (o TSDoc quebra o texto em ~80 colunas). O texto antes
 * do primeiro item é um parágrafo próprio.
 */
export function docBlocks(text: string): DocBlock[] {
  const blocks: DocBlock[] = [];
  for (const chunk of text.split(/\n\s*\n/)) {
    const prose: string[] = [];
    const items: string[][] = [];
    for (const raw of chunk.split("\n")) {
      const line = raw.trim();
      if (line === "") continue;
      if (line.startsWith("- ")) items.push([line.slice(2)]);
      else if (items.length > 0) items[items.length - 1].push(line);
      else prose.push(line);
    }
    if (prose.length > 0) blocks.push({ kind: "paragraph", text: join(prose) });
    if (items.length > 0) blocks.push({ kind: "list", items: items.map(join) });
  }
  return blocks;
}
