import { useMediaQuery } from "../hooks/use-media-query";
import { breakpointQuery, type KitBreakpoint } from "./breakpoints";
import { useKit } from "./kit-provider";

/** A tela em relação aos cortes do kit (`useDisplay`). */
export interface KitDisplay {
  /** Se a tela está abaixo do `mobileBreakpoint` do provider (padrão `md`). */
  mobile: boolean;
  /** O corte do celular em vigor (`display.mobileBreakpoint` do `KitProvider`). */
  mobileBreakpoint: KitBreakpoint;
  /** O maior corte que casa; `base` abaixo de `sm`. */
  name: "base" | KitBreakpoint;
  smAndUp: boolean;
  mdAndUp: boolean;
  lgAndUp: boolean;
  xlAndUp: boolean;
}

/**
 * A largura da tela por corte, com o corte do celular do `KitProvider`
 * (`display.mobileBreakpoint`). No servidor, antes de hidratar, responde
 * desktop: `mobile: false`, todos os `*AndUp` verdadeiros e `name: "xl"`.
 */
export function useDisplay(): KitDisplay {
  const { display } = useKit();
  const smAndUp = useMediaQuery(breakpointQuery("sm"), true);
  const mdAndUp = useMediaQuery(breakpointQuery("md"), true);
  const lgAndUp = useMediaQuery(breakpointQuery("lg"), true);
  const xlAndUp = useMediaQuery(breakpointQuery("xl"), true);
  const up: Record<KitBreakpoint, boolean> = { sm: smAndUp, md: mdAndUp, lg: lgAndUp, xl: xlAndUp };
  const name = xlAndUp ? "xl" : lgAndUp ? "lg" : mdAndUp ? "md" : smAndUp ? "sm" : "base";
  return {
    mobile: !up[display.mobileBreakpoint],
    mobileBreakpoint: display.mobileBreakpoint,
    name,
    smAndUp,
    mdAndUp,
    lgAndUp,
    xlAndUp,
  };
}
