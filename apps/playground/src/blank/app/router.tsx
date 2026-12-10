import type { ComponentType } from "react";
import { createHashRouter, type RouteObject } from "react-router";

import type { AppRoute, LayoutName } from "../core/routing/define-routes";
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
    .map(({ name, path, lazy }) => ({ id: name, path, lazy })),
}));

// Por hash: a página é servida como arquivo (`blank.html`), sem fallback do
// servidor para as rotas. Num app com servidor próprio, `createBrowserRouter`.
export const router = createHashRouter([{ path: "/", Component: Root, children: layoutRoutes }]);
