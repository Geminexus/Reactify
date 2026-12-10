import type { AppRoute } from "../core/routing/define-routes";
import { artistRoutes } from "../modules/artist";
import { genreRoutes } from "../modules/genre";
import { musicRoutes } from "../modules/music";
import { userRoutes } from "../modules/user";

// Todas as rotas do app: as de cada módulo (`modules/<módulo>/routes.ts`,
// com `defineRoutes`), juntas. Módulo novo entra aqui.
export const appRoutes = [
  ...musicRoutes,
  ...artistRoutes,
  ...genreRoutes,
  ...userRoutes,
] as const satisfies readonly AppRoute[];

export type AppRouteDefinition = (typeof appRoutes)[number];
