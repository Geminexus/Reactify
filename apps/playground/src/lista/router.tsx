import { useCallback, useSyncExternalStore, type ReactElement, type ReactNode } from "react";

import type { LinkRenderProps } from "@geminexus/reactify";

// Roteador mínimo por hash: a página é servida como arquivo estático
// (`lista.html`), então o caminho do app mora depois do `#`.

function subscribe(listener: () => void): () => void {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function readPath(): string {
  const raw = window.location.hash.replace(/^#/, "");
  return raw.startsWith("/") ? raw : "/";
}

/** O caminho aberto, com a query (`/lista/busca?q=numb`). */
export function useLocationPath(): string {
  return useSyncExternalStore(subscribe, readPath, () => "/");
}

/** Só o caminho, sem a query: é o que o `currentPath` do kit compara. */
export function pathOf(location: string): string {
  return location.split("?")[0] ?? "/";
}

export function queryOf(location: string, key: string): string {
  const query = location.split("?")[1] ?? "";
  return new URLSearchParams(query).get(key) ?? "";
}

export function navigate(href: string): void {
  window.location.hash = href;
}

export function useNavigate(): (href: string) => void {
  return useCallback((href: string) => navigate(href), []);
}

// O kit não expõe o `isExternalHref` (lacuna anotada): o app repete a regra.
const EXTERNAL = /^([a-z][a-z\d+.-]*:|\/\/)/i;

// O link do router para o kit: caminho interno vira `#/…`, externo segue igual.
// Função estável, fora do componente (o provider exige).
export function linkRenderer(
  href: string,
  children: ReactNode,
  props: LinkRenderProps,
): ReactElement {
  const target = EXTERNAL.test(href) || href.startsWith("#") ? href : `#${href}`;
  return (
    <a {...props} href={target}>
      {children}
    </a>
  );
}
