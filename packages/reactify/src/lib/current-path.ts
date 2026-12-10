import { createContext, useContext } from "react";

/**
 * O caminho da página aberta, num contexto só dele: a troca de rota renderiza
 * de novo só quem lê a rota (a navegação, as abas, a casca), não toda peça que
 * lê o `useKit()`. O `KitProvider` o fornece (o aninhado herda o de fora).
 */
export const CurrentPathContext = createContext<string | undefined>(undefined);

/**
 * O caminho da página aberta (`/pedidos/42`), o `currentPath` do
 * `KitProvider`; `undefined` sem provider ou sem a prop. Só quem chama este
 * hook renderiza de novo quando a rota muda.
 *
 * @example
 * const path = useCurrentPath();
 * const activeId = path === undefined ? undefined : matchActivePath(items, path);
 */
export function useCurrentPath(): string | undefined {
  return useContext(CurrentPathContext);
}
