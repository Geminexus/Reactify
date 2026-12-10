import { defineRoutes } from "../../core/routing/define-routes";

// Rotas do módulo do usuário.
export const userRoutes = defineRoutes([
  { name: "user.favorites", path: "/favoritos", lazy: () => import("./pages/favorites-page") },
  { name: "user.profile", path: "/perfil", lazy: () => import("./pages/profile-page") },
]);
