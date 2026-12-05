/** Breakpoints responsivos do kit, os mesmos do Tailwind 4: sm 40rem, md 48rem, lg 64rem, xl 80rem. */
export const kitBreakpoints = ["sm", "md", "lg", "xl"] as const;

export type KitBreakpoint = (typeof kitBreakpoints)[number];

/** Um breakpoint ou `base`, a faixa abaixo de `sm`. */
export type KitBreakpointName = "base" | KitBreakpoint;

/** Valor único ou um valor por breakpoint; `base` vale abaixo de `sm`. */
export type Responsive<T> = T | Partial<Record<KitBreakpointName, T>>;

/**
 * Padrão dos breakpoints, em rem: o espelho de `foundations/breakpoints.css`
 * (um teste confere os dois). Vale quando a variável não está no `:root`:
 * servidor, jsdom, CSS do kit ainda não carregado.
 */
const BREAKPOINT_REM: Record<KitBreakpoint, number> = { sm: 40, md: 48, lg: 64, xl: 80 };

const ENTRY_ORDER = ["base", ...kitBreakpoints] as const;

/** Um breakpoint lido do CSS: número e unidade (`rem` ou `px`). */
interface Length {
  value: number;
  unit: "rem" | "px";
}

type Scale = Record<KitBreakpoint, Length>;

const LENGTH = /^(\d+(?:\.\d+)?)(rem|px)$/;

// Lidos uma vez, na primeira consulta (ver `resetBreakpointsForTest`).
let screenScale: Scale | undefined;
let containerScale: Scale | undefined;
let rootFontPx: number | undefined;

function readScale(prefix: string): Scale {
  const style = typeof document === "undefined" ? null : getComputedStyle(document.documentElement);
  const scale = {} as Scale;
  for (const breakpoint of kitBreakpoints) {
    const match = LENGTH.exec(style?.getPropertyValue(`${prefix}${breakpoint}`).trim() ?? "");
    scale[breakpoint] = match
      ? { value: Number(match[1]), unit: match[2] as Length["unit"] }
      : { value: BREAKPOINT_REM[breakpoint], unit: "rem" };
  }
  return scale;
}

function screen(): Scale {
  // No servidor não guarda: o valor do app só existe no navegador.
  if (typeof document === "undefined") return readScale("--breakpoint-");
  return (screenScale ??= readScale("--breakpoint-"));
}

function container(): Scale {
  if (typeof document === "undefined") return readScale("--container-kit-");
  return (containerScale ??= readScale("--container-kit-"));
}

/** O `font-size` do `<html>` em px (o rem do container query), lido uma vez; 16 sem ele. */
function rootFontSize(): number {
  if (rootFontPx !== undefined) return rootFontPx;
  if (typeof document === "undefined") return 16;
  const size = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
  rootFontPx = Number.isFinite(size) && size > 0 ? size : 16;
  return rootFontPx;
}

/**
 * Media query de largura mínima do breakpoint: `md` vira `(min-width: 48rem)`.
 *
 * O valor vem de `--breakpoint-<breakpoint>` no `:root` (o `@theme static` do app
 * o troca), lido uma vez na primeira chamada; sem a variável, o padrão do kit.
 * Trocar a variável com o app rodando, ou carregar o CSS do app depois do
 * primeiro render, só vale ao recarregar a página.
 */
export function breakpointQuery(breakpoint: KitBreakpoint): string {
  const { value, unit } = screen()[breakpoint];
  return `(min-width: ${value}${unit})`;
}

/**
 * Largura mínima do breakpoint de contêiner em px (`--container-kit-<breakpoint>`, com
 * o rem pelo `font-size` do `<html>`, como no container query do CSS).
 */
export function containerBreakpointPx(breakpoint: KitBreakpoint): number {
  const { value, unit } = container()[breakpoint];
  return unit === "px" ? value : value * rootFontSize();
}

/** O maior breakpoint de contêiner que cabe em `width` (px); `base` abaixo de `sm`. */
export function containerBreakpointName(width: number): KitBreakpointName {
  let name: KitBreakpointName = "base";
  for (const breakpoint of kitBreakpoints) {
    if (width >= containerBreakpointPx(breakpoint)) name = breakpoint;
  }
  return name;
}

/** Só para teste: esquece os breakpoints e o `font-size` lidos, para a próxima leitura valer. */
export function resetBreakpointsForTest(): void {
  screenScale = undefined;
  containerScale = undefined;
  rootFontPx = undefined;
}

function isByBreakpoint<T>(value: Responsive<T>): value is Partial<Record<KitBreakpointName, T>> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length > 0 &&
    Object.keys(value).every((key) => (ENTRY_ORDER as readonly string[]).includes(key))
  );
}

/**
 * Normaliza um valor responsivo em pares `[breakpoint, valor]` na ordem
 * `base, sm, md, lg, xl`. Valor simples vira só `base`; `undefined`, lista vazia.
 */
export function responsiveEntries<T>(
  value: Responsive<T> | undefined,
): Array<[KitBreakpointName, T]> {
  if (value === undefined) return [];
  if (!isByBreakpoint(value)) return [["base", value as T]];
  const entries: Array<[KitBreakpointName, T]> = [];
  for (const key of ENTRY_ORDER) {
    const item = value[key];
    if (item !== undefined) entries.push([key, item]);
  }
  return entries;
}

/**
 * Valor do maior breakpoint definido até `name`; valor simples vale em todo breakpoint.
 *
 * @example resolveResponsive({ base: 1, md: 3 }, "lg") // 3
 */
export function resolveResponsive<T>(value: Responsive<T>, name: KitBreakpointName): T | undefined {
  const limit = ENTRY_ORDER.indexOf(name);
  let resolved: T | undefined;
  for (const [breakpoint, item] of responsiveEntries(value)) {
    if (ENTRY_ORDER.indexOf(breakpoint) <= limit) resolved = item;
  }
  return resolved;
}
