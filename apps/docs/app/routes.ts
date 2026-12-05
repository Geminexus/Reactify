import path from "node:path";
import { fileURLToPath } from "node:url";
import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

import { homeRoutes, pageRoutes, readContent } from "./lib/content-source";
import { locales } from "./lib/locale";

// Uma rota por página do conteúdo (`content/<idioma>/<seção>/<slug>.mdx`), no
// layout da doc; o endereço sai do slug e do idioma (`pathFor`). O início tem
// uma rota por idioma ativo (`/`, `/en`).
const contentDir = fileURLToPath(new URL("../content", import.meta.url));
const pages = pageRoutes(readContent(contentDir), locales);

export default [
  index("routes/home.tsx"),
  ...homeRoutes(locales).map((home) => route(home.path, "routes/home.tsx", { id: home.id })),
  layout(
    "site/doc-layout.tsx",
    pages.map((page) =>
      route(page.path, path.posix.join("../content", page.file), { id: page.id }),
    ),
  ),
] satisfies RouteConfig;
