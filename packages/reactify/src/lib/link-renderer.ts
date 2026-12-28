import { createElement, type ElementType } from "react";

import { isExternalHref } from "./active-path";
import { warnOnce } from "./dev-warning";
import type { LinkRenderer } from "./kit-provider";

/** O router de quem é o `Link`: diz como o `href` vira as props dele. */
export type LinkRouter = "react-router" | "next" | "tanstack";

/** Um `href` interno partido em caminho, busca (com o `?`) e âncora (sem o `#`). */
export interface HrefParts {
  path: string;
  search: string;
  hash: string;
}

export interface LinkRendererOptions {
  /**
   * O router do `Link`. `react-router` (padrão) passa o destino em `to`;
   * `next` passa em `href`; `tanstack` parte o destino em `to`, `search`
   * (objeto) e `hash`, que é como o TanStack Router recebe.
   */
  router?: LinkRouter;
  /**
   * Lê a busca (`"?pagina=2"`) como o seu router lê, no `tanstack`. O padrão
   * faz o mesmo que o `defaultParseSearch` dele (cada valor passa por
   * `JSON.parse`; o que não é JSON fica texto). Passe o seu quando o router
   * foi criado com `parseSearch` próprio.
   */
  parseSearch?: (search: string) => Record<string, unknown>;
  /**
   * Monta as props do destino por conta própria (outro router, rota tipada):
   * recebe o `href` interno e devolve o que o `Link` espera. Vence o `router`.
   */
  linkProps?: (href: string) => Record<string, unknown>;
}

/**
 * Parte um `href` interno em caminho, busca e âncora, sem ler a página (igual
 * no servidor e no cliente). A busca vem com o `?` e a âncora sem o `#`; o que
 * falta vem vazio.
 *
 * @example
 * splitHref("/pedidos?pagina=2#itens");
 * // { path: "/pedidos", search: "?pagina=2", hash: "itens" }
 */
export function splitHref(href: string): HrefParts {
  const hashAt = href.indexOf("#");
  const beforeHash = hashAt === -1 ? href : href.slice(0, hashAt);
  const searchAt = beforeHash.indexOf("?");
  return {
    path: searchAt === -1 ? beforeHash : beforeHash.slice(0, searchAt),
    search: searchAt === -1 ? "" : beforeHash.slice(searchAt),
    hash: hashAt === -1 ? "" : href.slice(hashAt + 1),
  };
}

// Um valor da busca como o TanStack Router lê por padrão: JSON quando é JSON
// (`2`, `true`, `["a"]`), senão o texto.
function parseSearchValue(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

// A busca como objeto; chave repetida vira lista, na ordem em que aparece.
function parseSearchObject(search: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, raw] of new URLSearchParams(search)) {
    const value = parseSearchValue(raw);
    if (!Object.hasOwn(result, key)) result[key] = value;
    else if (Array.isArray(result[key])) (result[key] as unknown[]).push(value);
    else result[key] = [result[key], value];
  }
  return result;
}

function tanstackProps(
  href: string,
  parseSearch: (search: string) => Record<string, unknown>,
): Record<string, unknown> {
  const { path, search, hash } = splitHref(href);
  return {
    // Sem caminho (`?pagina=2`, `#itens`), o destino é a rota aberta.
    ...(path === "" ? {} : { to: path }),
    ...(search === "" ? {} : { search: parseSearch(search) }),
    ...(hash === "" ? {} : { hash }),
  };
}

function resolveLinkProps(options: LinkRendererOptions): (href: string) => Record<string, unknown> {
  if (options.linkProps) return options.linkProps;
  const router = options.router ?? "react-router";
  if (router === "next") return (href) => ({ href });
  if (router === "tanstack") {
    const parseSearch = options.parseSearch ?? parseSearchObject;
    return (href) => tanstackProps(href, parseSearch);
  }
  if (router !== "react-router") {
    warnOnce(
      `createLinkRenderer: o router "${String(router)}" não existe. Use "react-router", "next" ou "tanstack", ou passe \`linkProps\` para montar as props do seu Link.`,
    );
  }
  return (href) => ({ to: href });
}

/**
 * Cria o `linkRenderer` do `KitProvider` a partir do `Link` do router do app:
 * o destino interno vai pelo `Link` (troca de tela sem recarregar) e o externo
 * (`https:`, `mailto:`, `//host`) fica num `<a>` comum. As props do kit (a
 * classe, o `aria-current`, o `aria-label`, os `data-*`) chegam aos dois.
 *
 * Chame uma vez, fora do componente: a função devolvida é estável.
 *
 * @example
 * // React Router
 * import { Link } from "react-router";
 * const linkRenderer = createLinkRenderer(Link);
 *
 * @example
 * // Next.js
 * import Link from "next/link";
 * const linkRenderer = createLinkRenderer(Link, { router: "next" });
 *
 * @example
 * // TanStack Router
 * import { Link } from "@tanstack/react-router";
 * const linkRenderer = createLinkRenderer(Link, { router: "tanstack" });
 */
export function createLinkRenderer(
  link: ElementType,
  options: LinkRendererOptions = {},
): LinkRenderer {
  if (!link) {
    warnOnce(
      "createLinkRenderer: faltou o `Link` do router (`createLinkRenderer(Link)`). Sem ele, os links do kit saem como `<a>` e recarregam a página.",
    );
  }
  const linkProps = resolveLinkProps(options);
  return (href, children, props) => {
    if (!link || isExternalHref(href)) return createElement("a", { ...props, href }, children);
    return createElement(link, { ...props, ...linkProps(href) }, children);
  };
}
