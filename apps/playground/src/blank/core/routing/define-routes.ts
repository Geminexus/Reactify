import type { NonIndexRouteObject } from "react-router";

/** Os layouts do app, na pasta `app/layouts`. Sem `layout`, a rota entra no `default`. */
export type LayoutName = "default" | "blank";

/**
 * Como a tela entra ao navegar para ela (só no celular; no desktop, nunca):
 * `push` desliza da direita, como uma tela empilhada. Voltar não anima.
 */
export type RouteTransition = "push";

/** O `handle` que as rotas do app levam ao React Router. */
export interface AppRouteHandle {
  name: string;
  transition?: RouteTransition;
}

/**
 * Uma rota do app: o `name` é como o resto do app se refere a ela; o `path`
 * só aparece aqui. A tela entra por `lazy` (componente, `loader` e afins do
 * React Router), carregada quando a rota abre.
 */
export interface AppRoute<Name extends string = string, Path extends string = string> {
  name: Name;
  path: Path;
  layout?: LayoutName;
  transition?: RouteTransition;
  lazy: NonIndexRouteObject["lazy"];
}

/**
 * As rotas de um módulo. Só devolve a lista, mas guarda os nomes e os paths
 * como literais: é deles que saem os tipos de `route()` e `useNavigateTo()`.
 */
export function defineRoutes<const Routes extends readonly AppRoute[]>(routes: Routes): Routes {
  return routes;
}
