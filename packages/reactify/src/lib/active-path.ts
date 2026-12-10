/** Um destino que pode ser a página aberta: um link da navegação ou uma aba. */
export interface PathCandidate {
  id: string;
  href: string;
  /** Só casa o caminho igual ao `href`, não as páginas dentro dele. */
  exact?: boolean;
  /** Desabilitado (com ou sem motivo) nunca é a página aberta. */
  disabled?: boolean | string;
}

// Esquema (`https:`, `mailto:`) ou dois separadores no começo (`//host`, e
// também `/\host` e `\\host`, que o navegador lê como `//host`).
const externalHref = /^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i;

/**
 * O destino leva para fora do app? Decide pela forma do texto, sem ler a
 * página (o servidor e o cliente concordam). Tab e quebra de linha saem antes,
 * como o parser de URL do navegador faz (`java\nscript:`, `/\t/host`). É o
 * que a navegação ativa e os links do `Markdown` usam: o `linkRenderer` do app
 * usa o mesmo para decidir entre o roteador e o `<a>` comum.
 *
 * @example
 * isExternalHref("https://transportadora.com/rastreio"); // true
 * isExternalHref("mailto:vendas@loja.com"); // true
 * isExternalHref("/pedidos/42"); // false
 */
export function isExternalHref(href: string): boolean {
  return externalHref.test(href.replace(/[\t\n\r]/g, "").trimStart());
}

// Sem `?query` e `#hash`, e sem a barra final (exceto a raiz `/`).
export function normalizePath(path: string): string {
  const end = path.search(/[?#]/);
  const clean = end === -1 ? path : path.slice(0, end);
  return clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean;
}

/**
 * Acha, entre os candidatos, o destino da página aberta: o de `href`
 * (normalizado) mais longo que é igual ao `path` ou, sem `exact`, um prefixo
 * dele por segmento inteiro (`/pedidos` casa `/pedidos/42`, não
 * `/pedidos-antigos`). O `href="/"` só casa o caminho exato. Desabilitado e
 * href externo são ignorados; no empate, vale o primeiro da ordem dada.
 * Devolve o `id` ou `undefined`. É o cálculo do item ativo da navegação e das
 * abas; passe o `currentPath` do `KitProvider` (`useCurrentPath()`).
 *
 * @example
 * matchActivePath(
 *   [
 *     { id: "orders", href: "/pedidos" },
 *     { id: "new", href: "/pedidos/novo", exact: true },
 *   ],
 *   "/pedidos/42",
 * ); // "orders"
 */
export function matchActivePath(
  candidates: ReadonlyArray<PathCandidate>,
  path: string,
): string | undefined {
  const current = normalizePath(path);
  let bestId: string | undefined;
  let bestLength = -1;
  for (const candidate of candidates) {
    if (candidate.disabled || isExternalHref(candidate.href)) continue;
    const href = normalizePath(candidate.href);
    // Sem caminho (`""`, `#secao`, `?q=1`): casaria qualquer rota.
    if (!href.startsWith("/")) continue;
    const matches =
      href === current || (!candidate.exact && href !== "/" && current.startsWith(`${href}/`));
    // `>` estrito: no empate fica o primeiro.
    if (matches && href.length > bestLength) {
      bestId = candidate.id;
      bestLength = href.length;
    }
  }
  return bestId;
}
