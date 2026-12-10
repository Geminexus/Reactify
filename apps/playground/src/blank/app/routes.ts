import type { AppRoute } from "../core/routing/define-routes";

// Todas as rotas do app: as de cada módulo (`modules/<módulo>/routes.ts`,
// com `defineRoutes`), juntas. Módulo novo entra aqui: `[...xRoutes, ...yRoutes]`.
export const appRoutes = [] as const satisfies readonly AppRoute[];

export type AppRouteDefinition = (typeof appRoutes)[number];
