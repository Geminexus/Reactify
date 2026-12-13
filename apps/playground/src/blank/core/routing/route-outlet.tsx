import type { ReactElement } from "react";
import { Outlet, useLocation, useMatches, useNavigationType } from "react-router";

import { useResponsiveValue } from "@geminexus/reactify";

import type { AppRouteHandle } from "./define-routes";

/**
 * O `Outlet` dos layouts, com a transição da rota aberta. Marca
 * `data-route-transition` só no celular (o `mobile` do kit, pelo
 * `display.mobileBreakpoint` do `KitProvider`) e só ao navegar para frente
 * (`PUSH`): no desktop, ao voltar e no carregamento inicial, nada anima. A
 * animação é do CSS (`theme.css`).
 */
export function RouteOutlet(): ReactElement {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const handle = useMatches().at(-1)?.handle as AppRouteHandle | undefined;
  // Renderiza de novo só quando a tela cruza o breakpoint do celular.
  const mobile = useResponsiveValue({ mobile: true }, { fallback: false });
  const transition = mobile && navigationType === "PUSH" ? handle?.transition : undefined;
  // A chave remonta a tela a cada endereço: a animação roda de novo de um
  // artista para outro, na mesma rota.
  return (
    <div key={pathname} data-route-transition={transition}>
      <Outlet />
    </div>
  );
}
