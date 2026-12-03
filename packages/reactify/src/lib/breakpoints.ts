/** Cortes responsivos do kit, os mesmos do Tailwind 4: sm 40rem, md 48rem, lg 64rem, xl 80rem. */
export const kitBreakpoints = ["sm", "md", "lg", "xl"] as const;

export type KitBreakpoint = (typeof kitBreakpoints)[number];

/** Valor único ou um valor por corte; `base` vale abaixo de `sm`. */
export type Responsive<T> = T | Partial<Record<"base" | KitBreakpoint, T>>;

const BREAKPOINT_REM: Record<KitBreakpoint, number> = { sm: 40, md: 48, lg: 64, xl: 80 };

const ENTRY_ORDER = ["base", ...kitBreakpoints] as const;

/** Media query de largura mínima do corte: `md` vira `(min-width: 48rem)`. */
export function breakpointQuery(breakpoint: KitBreakpoint): string {
  return `(min-width: ${BREAKPOINT_REM[breakpoint]}rem)`;
}

function isByBreakpoint<T>(
  value: Responsive<T>,
): value is Partial<Record<"base" | KitBreakpoint, T>> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length > 0 &&
    Object.keys(value).every((key) => (ENTRY_ORDER as readonly string[]).includes(key))
  );
}

/**
 * Normaliza um valor responsivo em pares `[corte, valor]` na ordem
 * `base, sm, md, lg, xl`. Valor simples vira só `base`; `undefined`, lista vazia.
 */
export function responsiveEntries<T>(
  value: Responsive<T> | undefined,
): Array<["base" | KitBreakpoint, T]> {
  if (value === undefined) return [];
  if (!isByBreakpoint(value)) return [["base", value as T]];
  const entries: Array<["base" | KitBreakpoint, T]> = [];
  for (const key of ENTRY_ORDER) {
    const item = value[key];
    if (item !== undefined) entries.push([key, item]);
  }
  return entries;
}
