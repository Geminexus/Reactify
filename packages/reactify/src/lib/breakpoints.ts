import { warnOnce } from "./dev-warning";

/** Breakpoints responsivos do kit, os mesmos do Tailwind 4: sm 40rem, md 48rem, lg 64rem, xl 80rem. */
export const kitBreakpoints = ["sm", "md", "lg", "xl"] as const;

export type KitBreakpoint = (typeof kitBreakpoints)[number];

/** Um breakpoint ou `base`, a faixa abaixo de `sm`. */
export type KitBreakpointName = "base" | KitBreakpoint;

/**
 * Valor único ou um valor por breakpoint; `base` vale abaixo de `sm`.
 * Breakpoint não citado herda do menor citado abaixo dele.
 *
 * `mobile` é o atalho do breakpoint de celular do app (`display.mobileBreakpoint`
 * do `KitProvider`, padrão `md`): `{ mobile: true }` vale abaixo dele, e acima
 * vale o padrão da peça. Use `mobile` sozinho: misturado a `base`, `sm`… gera
 * `console.error` em dev e é ignorado.
 *
 * Quem resolve sem saber o padrão da peça (sem `fallback`) trata `mobile` de
 * dois jeitos: por JS (`resolveResponsive`, `useResponsiveValue`) acima do
 * breakpoint de celular dá `undefined`, e a peça aplica o próprio padrão; por
 * CSS (`responsiveEntries`, `responsiveClasses`) não há como "voltar ao
 * padrão", então avisa em dev e o valor vale em todo breakpoint. As peças do
 * kit passam o fallback; passe-o também ao usar os helpers.
 *
 * @example
 * const block: Responsive<boolean> = { mobile: true }; // largura toda só no celular
 */
export type Responsive<T> = T | Partial<Record<KitBreakpointName | "mobile", T>>;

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

/** O breakpoint de celular quando ninguém diz outro: o padrão do `KitProvider`. */
export const DEFAULT_MOBILE_BREAKPOINT: KitBreakpoint = "md";

type ByBreakpoint<T> = Partial<Record<KitBreakpointName | "mobile", T>>;

const RESPONSIVE_KEYS: readonly string[] = [...ENTRY_ORDER, "mobile"];

/**
 * Se o valor é um objeto por breakpoint (`{ base, sm, md, lg, xl, mobile }`,
 * com ao menos uma chave e só essas), e não um valor simples.
 *
 * @internal
 */
export function isByBreakpoint<T>(value: Responsive<T>): value is ByBreakpoint<T> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length > 0 &&
    Object.keys(value).every((key) => RESPONSIVE_KEYS.includes(key))
  );
}

/**
 * O valor de uma prop que não aceita breakpoint (`variant`, `color`,
 * `disabled`): um objeto simples (`{ mobile: "flat" }`) gera `console.error`
 * em dev com a origem (`label`) e as props da peça que aceitam, e vira
 * `undefined`, para valer o padrão da peça. Outro valor passa como veio.
 *
 * @internal
 */
export function withoutBreakpoints<T>(
  value: T,
  label: string,
  accepted: readonly string[],
): T | undefined {
  if (
    typeof value !== "object" ||
    value === null ||
    Object.getPrototypeOf(value) !== Object.prototype
  ) {
    return value;
  }
  warnOnce(
    `${label}: não aceita valor por breakpoint; usando o padrão da peça. ` +
      `Aceitam breakpoint: ${accepted.map((name) => `\`${name}\``).join(", ")}.`,
  );
  return undefined;
}

/**
 * Troca o atalho `mobile` pelos breakpoints que ele significa: `{ mobile: v }`
 * vira `{ base: v, [mobileBreakpoint]: fallback }` (o `fallback` é o padrão da
 * peça, que vale do breakpoint de celular para cima). Valor sem `mobile` volta
 * como veio.
 *
 * `mobile` misturado a outro breakpoint (`{ mobile: 1, sm: 2 }`) gera
 * `console.error` em dev e é ignorado. Sem `fallback`, não há o que valer acima
 * do breakpoint: também avisa em dev, e o valor vale em todo breakpoint.
 * `label` (`"Stack.direction"`) abre o aviso, para dizer de onde veio o valor.
 *
 * @example
 * normalizeResponsive({ mobile: true }, "md", false); // { base: true, md: false }
 */
export function normalizeResponsive<T>(
  value: Responsive<T>,
  mobileBreakpoint: KitBreakpoint,
  fallback?: T,
  label?: string,
): Responsive<T> {
  if (!isByBreakpoint(value) || !("mobile" in value)) return value;
  const { mobile, ...rest } = value;
  if (mobile === undefined) return rest;
  const origin = label ? `${label}: ` : "";
  const others = Object.keys(rest).filter((key) => rest[key as KitBreakpointName] !== undefined);
  if (others.length > 0) {
    warnOnce(
      `${origin}valor responsivo com \`mobile\` e ${others.map((key) => `\`${key}\``).join(", ")}: ` +
        "`mobile` é atalho do breakpoint de celular e vai sozinho; foi ignorado. " +
        "Use só `mobile` ou só os breakpoints (`base`, `sm`, `md`, `lg`, `xl`).",
    );
    return rest;
  }
  if (fallback === undefined) {
    warnOnce(
      `${origin}valor responsivo com \`mobile\` sem fallback (o padrão da peça acima do ` +
        "breakpoint de celular): o valor vale em todo breakpoint. Passe o fallback a quem normaliza.",
    );
    return { base: mobile };
  }
  return { base: mobile, [mobileBreakpoint]: fallback };
}

/** Opções de quem resolve um valor responsivo. */
export interface ResponsiveOptions<T> {
  /** O breakpoint de celular do atalho `mobile` (padrão `md`). */
  mobileBreakpoint?: KitBreakpoint;
  /** O padrão da peça, que vale do breakpoint de celular para cima com `mobile`. */
  fallback?: T;
  /** A origem do valor nos avisos de dev (`"Stack.direction"`). */
  label?: string;
}

/**
 * Normaliza um valor responsivo em pares `[breakpoint, valor]` na ordem
 * `base, sm, md, lg, xl`. Valor simples vira só `base`; `undefined`, lista vazia.
 * O atalho `mobile` passa pelo `normalizeResponsive`, com o `mobileBreakpoint`,
 * o `fallback` e o `label` dados (padrão `md`, sem fallback).
 */
export function responsiveEntries<T>(
  value: Responsive<T> | undefined,
  options: ResponsiveOptions<T> = {},
): Array<[KitBreakpointName, T]> {
  if (value === undefined) return [];
  const normalized = normalizeResponsive(
    value,
    options.mobileBreakpoint ?? DEFAULT_MOBILE_BREAKPOINT,
    options.fallback,
    options.label,
  );
  if (!isByBreakpoint(normalized)) return [["base", normalized as T]];
  const entries: Array<[KitBreakpointName, T]> = [];
  for (const key of ENTRY_ORDER) {
    const item = normalized[key];
    if (item !== undefined) entries.push([key, item]);
  }
  return entries;
}

/**
 * Os pares de quem resolve por CSS numa tabela por breakpoint: os do
 * `responsiveEntries` e, com `fallback` e um objeto sem `base`, o `fallback`
 * na base. Abaixo do primeiro breakpoint dado vale o padrão da peça, nunca
 * "nada" (`{ lg: "compact" }` não tira o espaçamento abaixo de `lg`).
 *
 * @internal
 */
export function cssEntries<T>(
  value: Responsive<T> | undefined,
  options: ResponsiveOptions<T> = {},
): Array<[KitBreakpointName, T]> {
  const entries = responsiveEntries(value, options);
  const { fallback } = options;
  if (fallback === undefined || entries.length === 0 || entries[0][0] === "base") return entries;
  return [["base", fallback], ...entries];
}

/**
 * Valor do maior breakpoint definido até `name`; valor simples vale em todo breakpoint.
 * `{ mobile: v }` vale `v` abaixo do `mobileBreakpoint` (padrão `md`) e, acima,
 * o `fallback` (sem ele, `undefined`: vale o padrão da peça).
 *
 * @example resolveResponsive({ base: 1, md: 3 }, "lg") // 3
 * @example resolveResponsive({ mobile: 1 }, "sm", { fallback: 2 }) // 1
 */
export function resolveResponsive<T>(
  value: Responsive<T>,
  name: KitBreakpointName,
  options: ResponsiveOptions<T> = {},
): T | undefined {
  const { mobileBreakpoint = DEFAULT_MOBILE_BREAKPOINT, fallback, label } = options;
  const limit = ENTRY_ORDER.indexOf(name);
  if (isMobileOnly(value)) {
    return limit < ENTRY_ORDER.indexOf(mobileBreakpoint) ? value.mobile : fallback;
  }
  let resolved: T | undefined;
  for (const [breakpoint, item] of responsiveEntries(value, {
    mobileBreakpoint,
    fallback,
    label,
  })) {
    if (ENTRY_ORDER.indexOf(breakpoint) <= limit) resolved = item;
  }
  return resolved;
}

/**
 * A precedência entre o valor local e o padrão em vigor (`KitDefaults`): o
 * local vence inteiro. A exceção é o atalho `{ mobile: v }`: `v` abaixo do
 * breakpoint de celular e, dele para cima, o padrão dado (texto ou objeto,
 * resolvido por breakpoint); onde o padrão não tem valor, o da peça
 * (`pieceDefault`, valor simples ou por breakpoint, como `{ base: 1, sm: 2,
 * md: 3 }`: cada degrau dele vale onde o padrão dado não diz nada). Sem padrão
 * dado, ou sem valor nenhum no breakpoint de celular, o local volta como veio
 * (a peça resolve o `mobile` sozinha).
 *
 * @example
 * composeMobile({ mobile: true }, { lg: true }, "md", false); // { base: true, md: false, lg: true }
 * composeMobile({ mobile: 1 }, { lg: 4 }, "sm", { base: 1, sm: 2, md: 3 });
 * // { base: 1, sm: 2, md: 3, lg: 4 }
 *
 * @internal
 */
export function composeMobile<T>(
  value: Responsive<T>,
  fallback: Responsive<T> | undefined,
  mobileBreakpoint: KitBreakpoint,
  pieceDefault?: Responsive<T>,
): Responsive<T> {
  if (fallback === undefined || !isMobileOnly(value)) return value;
  const start = ENTRY_ORDER.indexOf(mobileBreakpoint);
  const pieceAt = (name: KitBreakpointName) =>
    pieceDefault === undefined
      ? undefined
      : resolveResponsive(pieceDefault, name, { mobileBreakpoint });
  // O padrão dado num breakpoint; `{ mobile: v }` nele não diz nada acima do celular.
  const givenAt = (name: KitBreakpointName) =>
    isMobileOnly(fallback)
      ? ENTRY_ORDER.indexOf(name) < start
        ? fallback.mobile
        : undefined
      : resolveResponsive(fallback, name, { mobileBreakpoint });
  const at = (name: KitBreakpointName) => givenAt(name) ?? pieceAt(name);
  const atMobile = at(mobileBreakpoint);
  if (atMobile === undefined) return value;
  // Os degraus acima do celular: os do padrão dado e os da peça.
  const named = (source: Responsive<T> | undefined) =>
    source !== undefined && isByBreakpoint(source) && !isMobileOnly(source)
      ? responsiveEntries(source).map(([name]) => name)
      : [];
  const above = ENTRY_ORDER.filter(
    (name) =>
      ENTRY_ORDER.indexOf(name) > start &&
      (named(fallback).includes(name) || named(pieceDefault).includes(name)),
  ).map((name) => [name, at(name)] as const);
  return { base: value.mobile, [mobileBreakpoint]: atMobile, ...Object.fromEntries(above) };
}

// `{ mobile: v }` sem outro breakpoint definido.
function isMobileOnly<T>(value: Responsive<T>): value is { mobile: T } {
  if (!isByBreakpoint(value) || value.mobile === undefined) return false;
  return Object.entries(value).every(([key, item]) => key === "mobile" || item === undefined);
}
