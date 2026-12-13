import { defineRoutes } from "../../core/routing/define-routes";

// Rotas do módulo de músicas.
export const musicRoutes = defineRoutes([
  { name: "music.home", path: "/", lazy: () => import("./pages/home-page") },
  { name: "music.venues", path: "/onde-cantar", lazy: () => import("./pages/venues-page") },
  { name: "music.partyRoom", path: "/sala", lazy: () => import("./pages/party-room-page") },
]);
