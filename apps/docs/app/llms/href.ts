// Sem dependência: a casca (no navegador) usa para o `<link rel="alternate">`
// e o `markdown.ts` (no servidor), para os links dos `.md`.

/**
 * O endereço do `.md` de uma página do site, com a base: `/estilos/cor#x`
 * vira `/Reactify/estilos/cor.md#x`. Endereço de fora, âncora solta e
 * arquivo com extensão (`/api/Button.json`) só ganham a base quando são do site.
 */
export function markdownHref(href: string, base: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const hashAt = href.search(/[?#]/);
  const pathname = (hashAt === -1 ? href : href.slice(0, hashAt)).replace(/\/+$/, "");
  const rest = hashAt === -1 ? "" : href.slice(hashAt);
  const last = pathname.split("/").pop() ?? "";
  if (pathname === "") return `${base}${rest}`;
  const file = last.includes(".") ? pathname : `${pathname}.md`;
  return `${base}${file.slice(1)}${rest}`;
}
