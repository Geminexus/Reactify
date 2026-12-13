import type { ComponentType } from "react";
import { createHashRouter, type RouteObject } from "react-router";

import type { AppRoute, AppRouteHandle, LayoutName } from "../core/routing/define-routes";
import { BlankLayout } from "./layouts/blank-layout";
import { DefaultLayout } from "./layouts/default-layout";
import { Root } from "./root";
import { appRoutes } from "./routes";

const layouts: Record<LayoutName, ComponentType> = {
  default: DefaultLayout,
  blank: BlankLayout,
};

const routes: readonly AppRoute[] = appRoutes;

// Cada layout vira uma rota-pai sem path, com as rotas dos módulos que o pedem
// (sem `layout`, a rota entra no `default`).
const layoutRoutes: RouteObject[] = (Object.keys(layouts) as LayoutName[]).map((layout) => ({
  Component: layouts[layout],
  children: routes
    .filter((item) => (item.layout ?? "default") === layout)
    .map(({ name, path, lazy, transition }) => {
      const handle: AppRouteHandle = { name, transition };
      return { id: name, path, lazy, handle };
    }),
}));

// Por hash: a página é servida como arquivo (`blank.html`), sem fallback do
// servidor para as rotas. Num app com servidor próprio, `createBrowserRouter`.
export const router = createHashRouter([{ path: "/", Component: Root, children: layoutRoutes }]);

// Com o navegador ocioso depois da primeira tela, baixa o código de todas as
// rotas: nenhuma navegação espera o download da tela. O `lazy` de cada rota é
// um `import()`, e o navegador guarda o módulo; o React Router o reusa ao abrir.
function preloadRoutes(): void {
  for (const { lazy } of routes) if (typeof lazy === "function") void lazy();
}
if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(preloadRoutes);
else window.setTimeout(preloadRoutes, 1500);
