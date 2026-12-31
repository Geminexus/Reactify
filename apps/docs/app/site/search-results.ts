// Os resultados do Pagefind no formato da paleta, sem React: o trecho com os
// termos marcados e os grupos por seção.

/** O que o `data()` de um resultado do Pagefind traz e a busca usa. */
export interface PagefindResultData {
  /** O endereço da página no site, sem a base (`/componentes/chip/`). */
  url: string;
  /** O trecho, em HTML, com os termos achados em `<mark>`. */
  excerpt: string;
  /** `title` (o `h1`) e `section` (o `data-pagefind-meta` da casca). */
  meta: { title?: string; section?: string };
}

/** Um pedaço do trecho: texto puro, marcado quando é um termo achado. */
export interface ExcerptPart {
  text: string;
  mark: boolean;
}

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decode(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
      if (code[0] !== "#") return entities[code.toLowerCase()] ?? whole;
      const point =
        code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return Number.isFinite(point) ? String.fromCodePoint(point) : whole;
    });
}

/**
 * O trecho do Pagefind em pedaços de texto (sem HTML, entidades decodificadas),
 * os termos achados com `mark`: a paleta desenha sem `innerHTML`.
 */
export function excerptParts(html: string): ExcerptPart[] {
  const parts: ExcerptPart[] = [];
  html.split(/<mark>([\s\S]*?)<\/mark>/).forEach((piece, index) => {
    const text = decode(piece);
    if (text !== "") parts.push({ text, mark: index % 2 === 1 });
  });
  return parts;
}

/** Um resultado pronto para a paleta. */
export interface SearchHit {
  /** O endereço no site, sem barra no fim (`/componentes/chip`): o `Link` soma a base. */
  path: string;
  title: string;
  excerpt: ExcerptPart[];
}

// O `h1` é texto da página: o trecho do começo dela abre com o título, que a
// paleta já mostra em cima. Tira o título (e o ponto que o Pagefind põe).
function withoutTitle(parts: ExcerptPart[], title: string): ExcerptPart[] {
  const joined = parts.map((part) => part.text).join("");
  // Só o título inteiro: "Chipset" não perde o "Chip".
  const after = joined.startsWith(title) ? /^(\.\s*|\s+|$)/.exec(joined.slice(title.length)) : null;
  if (!after) return parts;
  let cut = title.length + after[0].length;
  const out: ExcerptPart[] = [];
  for (const part of parts) {
    if (cut >= part.text.length) {
      cut -= part.text.length;
      continue;
    }
    out.push(cut > 0 ? { ...part, text: part.text.slice(cut) } : part);
    cut = 0;
  }
  return out;
}

function pathOf(url: string): string {
  const clean = url
    .split(/[?#]/)[0]
    .replace(/index\.html$/, "")
    .replace(/\/+$/, "");
  return clean === "" ? "/" : clean;
}

/**
 * Os resultados agrupados por seção (`meta.section`), na ordem de `order`;
 * seção fora dela vai para o fim, na ordem em que apareceu. Dentro do grupo
 * fica a ordem do Pagefind (a relevância).
 */
export function groupHits(
  results: readonly PagefindResultData[],
  order: readonly string[],
): { section: string; hits: SearchHit[] }[] {
  const groups = new Map<string, SearchHit[]>();
  for (const result of results) {
    const section = result.meta.section ?? "";
    const hits = groups.get(section) ?? [];
    const title = result.meta.title ?? pathOf(result.url);
    hits.push({
      path: pathOf(result.url),
      title,
      excerpt: withoutTitle(excerptParts(result.excerpt), title),
    });
    groups.set(section, hits);
  }
  const rank = (section: string) => {
    const at = order.indexOf(section);
    return at === -1 ? order.length : at;
  };
  return [...groups.entries()]
    .map(([section, hits]) => ({ section, hits }))
    .sort((a, b) => rank(a.section) - rank(b.section));
}

/**
 * Os `max` primeiros resultados, com a página de título igual ao termo (sem
 * caixa nem espaço nas pontas) à frente, na ordem do Pagefind entre elas. O
 * Pagefind favorece a página curta: sem isto, os tipos da API com o nome do
 * termo empurravam a página dele para fora do corte da paleta.
 */
export function topResults<T extends Pick<PagefindResultData, "meta">>(
  results: readonly T[],
  query: string,
  max: number,
): T[] {
  const term = query.trim().toLowerCase();
  const exact = (result: T) => result.meta.title?.trim().toLowerCase() === term;
  return [...results.filter(exact), ...results.filter((result) => !exact(result))].slice(0, max);
}

/**
 * Os resultados que valem para o termo: sai o que o Pagefind achou só por uma
 * letra solta. Sem palavra que comece pelo termo, ele recua até a primeira
 * letra e devolve toda página que a tem sozinha ("xqzjk" trazia as páginas
 * com um "x" avulso, "qwjk" as do nível "Q" do código QR). Um termo de três
 * letras ou mais só fica com o resultado que tem alguma palavra marcada de
 * mais de uma letra; o resultado sem marca nenhuma (achado pelo título) fica.
 */
export function relevantResults<T extends Pick<PagefindResultData, "excerpt">>(
  results: readonly T[],
  query: string,
): T[] {
  if (query.trim().length < 3) return [...results];
  return results.filter((result) => {
    const marks = excerptParts(result.excerpt).filter((part) => part.mark);
    return (
      marks.length === 0 ||
      marks.some((part) => part.text.replace(/[^\p{L}\p{N}]/gu, "").length > 1)
    );
  });
}
