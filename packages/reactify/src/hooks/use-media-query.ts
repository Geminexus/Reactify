import { useCallback, useSyncExternalStore } from "react";

import { readQuery, subscribeQuery } from "../lib/display-store";

/**
 * Se a media query casa agora e reage quando muda. Sem `matchMedia` (SSR,
 * antes de hidratar): `serverValue`, `false` por padrão.
 *
 * Consultas de mesmo texto dividem um `MediaQueryList` só, com o
 * `useDisplay` e o `useBreakpoint` (que montam `breakpointQuery(breakpoint)`).
 * Para um breakpoint do kit, prefira o `useBreakpoint`; este é para consulta que
 * não é breakpoint (`(prefers-reduced-motion: reduce)`, `(orientation: portrait)`).
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback((onChange: () => void) => subscribeQuery(query, onChange), [query]);
  const getSnapshot = () => readQuery(query) ?? serverValue;
  return useSyncExternalStore(subscribe, getSnapshot, () => serverValue);
}
