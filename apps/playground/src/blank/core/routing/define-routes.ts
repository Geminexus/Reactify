import type { NonIndexRouteObject } from "react-router";

/** Os layouts do app, na pasta `app/layouts`. Sem `layout`, a rota entra no `default`. */
export type LayoutName = "default" | "blank";

/**
 * Uma rota do app: o `name` é como o resto do app se refere a ela; o `path`
 * só aparece aqui. A tela entra por `lazy` (componente, `loader` e afins do
 * React Router), carregada quando a rota abre.
 */
export interface AppRoute<Name extends string = string, Path extends string = string> {
  name: Name;
  path: Path;
  layout?: LayoutName;
  lazy: NonIndexRouteObject["lazy"];
}

/**
 * As rotas de um módulo. Só devolve a lista, mas guarda os nomes e os paths
 * como literais: é deles que saem os tipos de `route()` e `useNavigateTo()`.
 */
export function defineRoutes<const Routes extends readonly AppRoute[]>(routes: Routes): Routes {
  return routes;
}
