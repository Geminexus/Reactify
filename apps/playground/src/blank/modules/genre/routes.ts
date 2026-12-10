import { defineRoutes } from "../../core/routing/define-routes";

// Rotas do módulo de gêneros.
export const genreRoutes = defineRoutes([
  { name: "genre.list", path: "/generos", lazy: () => import("./pages/genre-list-page") },
]);
