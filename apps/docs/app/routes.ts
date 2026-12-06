import path from "node:path";
import { fileURLToPath } from "node:url";
import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

import {
  assertExamplesExist,
  homeRoutes,
  markdownRoutes,
  pageRoutes,
  readApiNames,
  readContent,
  readExampleIds,
  readTypeNames,
  usageFrameSlugs,
} from "./lib/content-source";
import { typeSlug } from "./api/type-path";
import { defaultLocale, locales } from "./lib/locale";

// Uma rota por página MDX do conteúdo (`content/<idioma>/<seção>/<slug>.mdx`),
// no layout da doc; o endereço sai do slug e do idioma (`pathFor`). O início
// tem uma rota por idioma ativo (`/`, `/en`). A página de API de cada
// componente (`/api/<Nome>`) e a de cada componente
// (`/componentes/<slug>`, de `content/<idioma>/componentes/<slug>.doc.ts`) e
// a de cada família de primitivos (`/primitivos/<slug>`, de
// `content/<idioma>/primitivos/<slug>.doc.ts`) são rotas com parâmetro, por
// idioma, na mesma casca. O exemplo sozinho
// (`/_exemplo/<id>`, o `iframe` das molduras) e o Uso de casca
// (`/_uso/<slug>`, o `iframe` do playground com `usage.layout: "app"`)
// ficam fora da casca.
const contentDir = fileURLToPath(new URL("../content", import.meta.url));
const examplesDir = fileURLToPath(new URL("../examples", import.meta.url));
const content = readContent(contentDir);
const pages = pageRoutes(
  content.filter((page) => page.kind === "mdx"),
  locales,
);
// Rota com `loader` sem nenhum endereço pré-renderizado reprova o build
// (`ssr: false`): a página de componente e o exemplo só entram quando há
// conteúdo para eles.
const hasDocs = content.some((page) => page.kind === "doc" && page.entry.section === "componentes");
const hasFamilies = content.some(
  (page) => page.kind === "doc" && page.entry.section === "primitivos",
);
const exampleIdList = readExampleIds(examplesDir);
const hasExamples = exampleIdList.length > 0;
// O exemplo pedido por um `<DocExample>` sem arquivo para o build aqui, com
// a página e o id, em vez de quebrar a página no loader da casca.
assertExamplesExist(content, exampleIdList);
const perLocale = (pattern: string, file: string, id: string) =>
  locales.map((locale) =>
    locale === defaultLocale
      ? route(pattern, file, { id })
      : route(`${locale}/${pattern}`, file, { id: `${id}-${locale}` }),
  );

// Os textos para agentes (`llms.txt` e o `.md` de cada página e de cada API):
// rotas de recurso, fora da casca, que o build grava como arquivo.
const generatedApi = fileURLToPath(new URL("../generated/api", import.meta.url));
const apiNames = readApiNames(generatedApi);
const typeNames = readTypeNames(generatedApi);
const markdown = markdownRoutes(content, locales, apiNames, typeNames);

export default [
  index("routes/home.tsx"),
  ...homeRoutes(locales).map((home) => route(home.path, "routes/home.tsx", { id: home.id })),
  ...markdown.map((item) => route(item.path, "routes/llms.ts", { id: item.id })),
  ...(hasExamples ? [route("_exemplo/:id", "routes/example.tsx", { id: "example" })] : []),
  ...(usageFrameSlugs(content).length > 0
    ? [route("_uso/:slug", "routes/usage.tsx", { id: "usage" })]
    : []),
  layout("site/doc-layout.tsx", [
    ...pages.map((page) =>
      route(page.path, path.posix.join("../content", page.file), { id: page.id }),
    ),
    // A página de cada tipo do kit (`/api/tipos/<chave>`), aberta pelos links da tabela.
    ...(typeNames.length > 0
      ? perLocale(typeSlug(":name"), "routes/api-type.tsx", "api-type")
      : []),
    ...perLocale("api/:name", "routes/api.tsx", "api"),
    ...(hasDocs ? perLocale("componentes/:slug", "routes/component.tsx", "component") : []),
    ...(hasFamilies
      ? perLocale("primitivos/:slug", "routes/primitive-family.tsx", "primitive-family")
      : []),
  ]),
] satisfies RouteConfig;
