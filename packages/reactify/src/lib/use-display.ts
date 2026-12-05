import { useMemo, useSyncExternalStore } from "react";

import { kitBreakpoints, type KitBreakpoint, type KitBreakpointName } from "./breakpoints";
import { getScreenSnapshot, screenName, subscribeScreen } from "./display-store";
import { useKit } from "./kit-provider";

/** Os breakpoints do kit a partir de um nome: os `*AndUp` e os `*AndDown`. */
export interface KitBreakpointFlags {
  /** O maior breakpoint que casa; `base` abaixo de `sm`. */
  name: KitBreakpointName;
  smAndUp: boolean;
  mdAndUp: boolean;
  lgAndUp: boolean;
  xlAndUp: boolean;
  /** Abaixo de `md` (o breakpoint de cima não casa). */
  smAndDown: boolean;
  /** Abaixo de `lg`. */
  mdAndDown: boolean;
  /** Abaixo de `xl`. */
  lgAndDown: boolean;
}

/** A tela em relação aos breakpoints do kit (`useDisplay`). */
export interface KitDisplay extends KitBreakpointFlags {
  /** Se a tela está abaixo do `mobileBreakpoint` do provider (padrão `md`). */
  mobile: boolean;
  /** O breakpoint do celular em vigor (`display.mobileBreakpoint` do `KitProvider`). */
  mobileBreakpoint: KitBreakpoint;
}

const ORDER: readonly KitBreakpointName[] = ["base", ...kitBreakpoints];

// Um objeto por nome: o mesmo nome devolve o mesmo objeto (===).
const flagsByName = new Map<KitBreakpointName, KitBreakpointFlags>();

/** As flags de um nome de breakpoint, num objeto estável por nome. */
export function breakpointFlags(name: KitBreakpointName): KitBreakpointFlags {
  let flags = flagsByName.get(name);
  if (!flags) {
    const at = ORDER.indexOf(name);
    flags = Object.freeze({
      name,
      smAndUp: at >= 1,
      mdAndUp: at >= 2,
      lgAndUp: at >= 3,
      xlAndUp: at >= 4,
      smAndDown: at < 2,
      mdAndDown: at < 3,
      lgAndDown: at < 4,
    });
    flagsByName.set(name, flags);
  }
  return flags;
}

const upKey = {
  sm: "smAndUp",
  md: "mdAndUp",
  lg: "lgAndUp",
  xl: "xlAndUp",
} as const satisfies Record<KitBreakpoint, keyof KitBreakpointFlags>;

/** O nome do breakpoint da tela; sem `matchMedia`, o `server`. */
export function useScreenName(server: KitBreakpointName = "xl"): KitBreakpointName {
  return useSyncExternalStore(
    subscribeScreen,
    () => {
      const snapshot = getScreenSnapshot();
      return snapshot ? screenName(snapshot) : server;
    },
    () => server,
  );
}

/**
 * A largura da tela por breakpoint, com o breakpoint do celular do `KitProvider`
 * (`display.mobileBreakpoint`). No servidor, antes de hidratar, responde
 * desktop: `mobile: false`, todos os `*AndUp` verdadeiros e `name: "xl"`.
 *
 * Devolve o mesmo objeto enquanto nenhum breakpoint vira e o `mobileBreakpoint`
 * não muda: renderiza no máximo quatro vezes em toda a faixa de larguras.
 * Para um breakpoint só, o `useBreakpoint` renderiza menos.
 */
export function useDisplay(): KitDisplay {
  const { display } = useKit();
  const name = useScreenName();
  const { mobileBreakpoint } = display;
  return useMemo(() => {
    const flags = breakpointFlags(name);
    return { ...flags, mobile: !flags[upKey[mobileBreakpoint]], mobileBreakpoint };
  }, [name, mobileBreakpoint]);
}

/**
 * `const largo = useBreakpoint("md")`: se a tela está no breakpoint (obrigatório)
 * ou acima dele. Só renderiza de novo quando esse breakpoint vira. No servidor (e
 * sem `matchMedia`) responde `server`, `true` por padrão (desktop).
 *
 * @example const largo = useBreakpoint("md"); // tela ≥ md; só renderiza quando vira
 */
export function useBreakpoint(name: KitBreakpoint, options: { server?: boolean } = {}): boolean {
  const { server = true } = options;
  return useSyncExternalStore(
    subscribeScreen,
    () => getScreenSnapshot()?.[name] ?? server,
    () => server,
  );
}
