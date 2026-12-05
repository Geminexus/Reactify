/**
 * Idiomas do site. O pt-BR é o padrão e fica na raiz (`/componentes/button`);
 * outro idioma ganha prefixo (`/en/components/button`). Idioma novo entra
 * aqui, com o dicionário em `app/i18n` e o conteúdo em `content/<idioma>`.
 */
export const locales = ["pt-BR"] as const;
export const defaultLocale = "pt-BR";
export type Locale = (typeof locales)[number];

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
