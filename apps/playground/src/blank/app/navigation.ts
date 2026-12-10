import { useCallback } from "react";
import { generatePath, useNavigate, type NavigateOptions, type PathParam } from "react-router";

import { appRoutes, type AppRouteDefinition } from "./routes";

/** O nome de uma rota do app (`"orders.detail"`). Nome inexistente não compila. */
export type RouteName = AppRouteDefinition["name"];

type PathOf<Name extends RouteName> = Extract<AppRouteDefinition, { name: Name }>["path"];

/** Os parâmetros que o path da rota pede: nenhum argumento quando não pede nada. */
export type RouteParamsArg<Name extends RouteName> = [PathParam<PathOf<Name>>] extends [never]
  ? []
  : [params: Record<PathParam<PathOf<Name>>, string | number>];

type RouteParams = Record<string, string | number>;

const pathByName = new Map<string, string>();
for (const { name, path } of appRoutes) {
  if (import.meta.env.DEV && pathByName.has(name)) {
    console.error(`Rota "${name}" declarada duas vezes: o nome de cada rota é único no app.`);
  }
  pathByName.set(name, path);
}

function pathOf(name: string): string {
  return pathByName.get(name) ?? "/";
}

// O path pede parâmetro (`:id`, `*`): o primeiro argumento depois do nome é o `params`.
function hasParams(path: string): boolean {
  return /[:*]/.test(path);
}

function buildHref(path: string, params: RouteParams | undefined): string {
  if (!params) return generatePath(path);
  const values = Object.fromEntries(
    Object.entries(params).map(([key, value]) => [key, `${value}`]),
  );
  return generatePath(path, values);
}

/**
 * O endereço de uma rota pelo nome: `route("orders.detail", { id: 42 })`. É o
 * que vai no `href` das peças do kit e no `to` do `Link`.
 */
export function route<Name extends RouteName>(name: Name, ...args: RouteParamsArg<Name>): string {
  return buildHref(pathOf(name), args[0]);
}

/**
 * Navega pelo nome: `navigateTo("orders.detail", { id: 42 })`, com as opções
 * do React Router no fim (`{ replace: true }`).
 */
export function useNavigateTo(): <Name extends RouteName>(
  name: Name,
  ...args: [...RouteParamsArg<Name>, options?: NavigateOptions]
) => void {
  const navigate = useNavigate();
  return useCallback(
    (name: RouteName, ...args: unknown[]) => {
      const path = pathOf(name);
      const [params, options] = hasParams(path) ? args : [undefined, ...args];
      void navigate(
        buildHref(path, params as RouteParams | undefined),
        options as NavigateOptions | undefined,
      );
    },
    [navigate],
  );
}
