import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { KitProvider } from "./kit-provider";
import { useDisplay } from "./use-display";
import { stubMatchMedia } from "../test/match-media";

// Larguras mínimas dos breakpoints, como o `breakpointQuery`.
const minWidth = (rem: number) => (query: string) => query === `(min-width: ${rem}rem)`;

/** Casa as consultas `min-width` até o breakpoint dado (a tela tem esta largura). */
function upTo(...rems: number[]) {
  return (query: string) => rems.some((rem) => minWidth(rem)(query));
}

describe("useDisplay", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("celular abaixo de sm: name base e nenhum AndUp", () => {
    stubMatchMedia(upTo());
    const { result } = renderHook(() => useDisplay());

    expect(result.current).toEqual({
      mobile: true,
      mobileBreakpoint: "md",
      name: "base",
      smAndUp: false,
      mdAndUp: false,
      lgAndUp: false,
      xlAndUp: false,
      smAndDown: true,
      mdAndDown: true,
      lgAndDown: true,
    });
  });

  it("name é o maior breakpoint que casa e os AndUp abaixo dele são verdadeiros", () => {
    stubMatchMedia(upTo(40, 48, 64));
    const { result } = renderHook(() => useDisplay());

    expect(result.current).toMatchObject({
      mobile: false,
      name: "lg",
      smAndUp: true,
      mdAndUp: true,
      lgAndUp: true,
      xlAndUp: false,
    });
  });

  it("mobile segue o breakpoint do provider e reage à mudança da tela", () => {
    const setMatch = stubMatchMedia(upTo(40, 48, 64));
    const wrapper = ({ children }: { children: ReactNode }) => (
      <KitProvider display={{ mobileBreakpoint: "xl" }}>{children}</KitProvider>
    );
    const { result } = renderHook(() => useDisplay(), { wrapper });

    expect(result.current.mobileBreakpoint).toBe("xl");
    expect(result.current.mobile).toBe(true);

    act(() => setMatch(upTo(40, 48, 64, 80)));
    expect(result.current.mobile).toBe(false);
    expect(result.current.name).toBe("xl");
  });

  it("no servidor responde desktop", () => {
    let display: ReturnType<typeof useDisplay> | undefined;
    function Probe() {
      display = useDisplay();
      return null;
    }
    renderToString(<Probe />);

    expect(display).toMatchObject({
      mobile: false,
      name: "xl",
      smAndUp: true,
      mdAndUp: true,
      lgAndUp: true,
      xlAndUp: true,
    });
  });
});
