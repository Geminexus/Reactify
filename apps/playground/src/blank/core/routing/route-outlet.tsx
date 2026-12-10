import type { ReactElement } from "react";
import { Outlet, useLocation, useMatches, useNavigationType } from "react-router";

import type { AppRouteHandle } from "./define-routes";

/**
 * O `Outlet` dos layouts, com a transição da rota aberta. Marca
 * `data-route-transition` só ao navegar para frente (`PUSH`): voltar e o
 * carregamento inicial não animam. A animação é do CSS (`theme.css`), só no
 * celular.
 */
export function RouteOutlet(): ReactElement {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const handle = useMatches().at(-1)?.handle as AppRouteHandle | undefined;
  const transition = navigationType === "PUSH" ? handle?.transition : undefined;
  // A chave remonta a tela a cada endereço: a animação roda de novo de um
  // artista para outro, na mesma rota.
  return (
    <div key={pathname} data-route-transition={transition}>
      <Outlet />
    </div>
  );
}
