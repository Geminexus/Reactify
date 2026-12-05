/**
 * Idiomas do site. O pt-BR é o padrão e fica na raiz (`/componentes/button`);
 * outro idioma ganha prefixo (`/en/components/button`). Idioma novo entra
 * aqui, com o dicionário em `app/i18n` e o conteúdo em `content/<idioma>`.
 */
const allLocales = ["pt-BR", "en"] as const;
export type Locale = (typeof allLocales)[number];
export const defaultLocale = "pt-BR";

// O valor que o `define` do Vite fixa no bundle (`vite.config.ts`).
declare const __DOCS_TEST_LOCALE__: boolean | undefined;

/**
 * O `en` é, por ora, o idioma de teste: ligado só no build do e2e
 * (`DOCS_TEST_LOCALE=1`), sem conteúdo traduzido, para provar a troca de
 * idioma e a queda para o pt-BR. No bundle vale o `define`; no Node (a
 * config e as rotas do build, os unitários), a variável de ambiente.
 */
const testLocale =
  typeof __DOCS_TEST_LOCALE__ === "boolean"
    ? __DOCS_TEST_LOCALE__
    : globalThis.process?.env?.DOCS_TEST_LOCALE === "1";

/** Os idiomas ativos no build. */
export const locales: readonly Locale[] = testLocale ? allLocales : ["pt-BR"];

/** A página resolvida de um endereço: idioma do conteúdo, slug e se caiu no padrão. */
export interface ResolvedPath {
  locale: string;
  slug: string;
  fallback: boolean;
}

// Tira a query, o hash e as barras das pontas: `/a/b/?x#y` vira `a/b`.
function cleanPath(path: string): string {
  return path.split(/[?#]/)[0].replace(/^\/+|\/+$/g, "");
}

/**
 * Rota pública → idioma, slug e se caiu no padrão. `available` = "<locale>:<slug>".
 * O primeiro segmento só conta como idioma se for um idioma ativo (`active`,
 * padrão `locales`) e não o padrão; senão é parte do slug do pt-BR. Página
 * pedida num idioma sem tradução cai para a do pt-BR com `fallback: true`.
 */
export function resolvePath(
  path: string,
  available: ReadonlySet<string>,
  active: readonly string[] = locales,
): ResolvedPath {
  const segments = cleanPath(path).split("/").filter(Boolean);
  const [first, ...rest] = segments;
  if (first === undefined || first === defaultLocale || !active.includes(first)) {
    return { locale: defaultLocale, slug: segments.join("/"), fallback: false };
  }
  const slug = rest.join("/");
  const translated = available.has(`${first}:${slug}`);
  if (!translated && available.has(`${defaultLocale}:${slug}`)) {
    return { locale: defaultLocale, slug, fallback: true };
  }
  return { locale: first, slug, fallback: false };
}

/** O endereço sem a base do site (`/Reactify/en/x` com base `/Reactify/` → `/en/x`). */
export function withoutBase(pathname: string, base: string): string {
  const prefix = base.replace(/\/$/, "");
  return prefix && pathname.startsWith(prefix) ? pathname.slice(prefix.length) || "/" : pathname;
}

/** Endereço de uma página num idioma (pt-BR sem prefixo). */
export function pathFor(slug: string, locale: string): string {
  const clean = cleanPath(slug);
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  if (clean === "") return prefix === "" ? "/" : prefix;
  return `${prefix}/${clean}`;
}
