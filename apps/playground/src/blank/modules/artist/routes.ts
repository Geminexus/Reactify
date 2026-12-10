import { defineRoutes } from "../../core/routing/define-routes";

// Rotas do módulo de artistas.
export const artistRoutes = defineRoutes([
  { name: "artist.list", path: "/artistas", lazy: () => import("./pages/artist-list-page") },
]);
