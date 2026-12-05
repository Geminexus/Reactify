import { StrictMode, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { act, render, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useMediaQuery } from "../hooks/use-media-query";
import { KitProvider } from "./kit-provider";
import { ResponsiveScopeProvider } from "./responsive-scope";
import { stubMatchMedia } from "../test/match-media";
import { getScreenSnapshot, subscribeScreen } from "./display-store";
import { useResponsiveValue } from "./use-container-display";
import { useBreakpoint, useDisplay } from "./use-display";

function Columns() {
  const columns = useResponsiveValue({ base: 1, sm: 2, md: 3 });
  return <span>{`colunas ${columns}`}</span>;
}

/** Casa as consultas `min-width` até os breakpoints dados (a tela tem esta largura). */
function upTo(...rems: number[]) {
  return (query: string) => rems.some((rem) => query === `(min-width: ${rem}rem)`);
}

describe("store da tela", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("useDisplay, useBreakpoint e useMediaQuery do mesmo breakpoint abrem um matchMedia por breakpoint", () => {
    const setMatch = stubMatchMedia(upTo(40, 48));
    const spy = vi.spyOn(window, "matchMedia");
    function Consumers() {
      useDisplay();
      useBreakpoint("md");
      useMediaQuery("(min-width: 48rem)");
      return null;
    }
    const { rerender } = render(<Consumers />);
    rerender(<Consumers />);
    act(() => setMatch(upTo(40, 48, 64)));

    const minWidth = spy.mock.calls.filter(([query]) => query.startsWith("(min-width"));
    expect(minWidth).toHaveLength(4);
  });

  it("useBreakpoint só renderiza de novo quando o seu breakpoint vira", () => {
    const setMatch = stubMatchMedia(upTo(40, 48));
    let renders = 0;
    function FromMd() {
      renders += 1;
      return <p>{useBreakpoint("md") ? "largo" : "estreito"}</p>;
    }
    const { getByText } = render(<FromMd />);
    const first = renders;

    act(() => setMatch(upTo(40, 48, 64)));
    expect(renders).toBe(first);

    act(() => setMatch(upTo(40)));
    expect(renders).toBe(first + 1);
    expect(getByText("estreito")).toBeInTheDocument();
  });

  it("um salto por vários breakpoints publica um snapshot só, coerente", () => {
    const setMatch = stubMatchMedia(upTo(40, 48, 64, 80));
    // O store avisa fora do React (o `act` juntaria os renders): cada aviso
    // registra o snapshot publicado.
    const seen: string[] = [];
    const unsubscribe = subscribeScreen(() => {
      const snapshot = getScreenSnapshot();
      seen.push(`${snapshot?.md}-${snapshot?.xl}`);
    });

    setMatch(upTo(40));
    unsubscribe();
    expect(seen).toEqual(["false-false"]);
  });

  it("no StrictMode, cada breakpoint tem uma assinatura só e a desmontagem a desfaz", () => {
    let opened = 0;
    const active = new Set<() => void>();
    vi.stubGlobal("matchMedia", (query: string) => {
      if (query.startsWith("(min-width")) opened += 1;
      return {
        matches: upTo(40, 48)(query),
        media: query,
        addEventListener: (_: string, listener: () => void) => active.add(listener),
        removeEventListener: (_: string, listener: () => void) => active.delete(listener),
      };
    });
    function Consumers() {
      useDisplay();
      useBreakpoint("md");
      return null;
    }
    const { unmount } = render(
      <StrictMode>
        <Consumers />
      </StrictMode>,
    );

    expect(opened).toBe(4);
    expect(active.size).toBe(4);
    unmount();
    expect(active.size).toBe(0);
  });

  it("useResponsiveValue segue o breakpoint da tela e, sem matchMedia, o server", () => {
    const setMatch = stubMatchMedia(upTo(40));
    const columns = { base: 1, sm: 2, md: 3 };
    const { result, unmount } = renderHook(() => useResponsiveValue(columns));
    expect(result.current).toBe(2);

    act(() => setMatch(upTo(40, 48, 64)));
    expect(result.current).toBe(3);
    unmount();

    vi.stubGlobal("matchMedia", undefined);
    const fallback = renderHook(() => useResponsiveValue(columns, { server: "lg" }));
    expect(fallback.result.current).toBe(3);
  });

  it("useResponsiveValue sem `server` vale a `base` no servidor", () => {
    const html = renderToString(<Columns />);
    expect(html).toContain("colunas 1");
  });

  it("useResponsiveValue aceita `mobile`, pelo mobileBreakpoint do provider", () => {
    const setMatch = stubMatchMedia(upTo(40, 48));
    function Wrapper({ children }: { children: ReactNode }) {
      return <KitProvider display={{ mobileBreakpoint: "lg" }}>{children}</KitProvider>;
    }
    const { result } = renderHook(() => useResponsiveValue({ mobile: 1 }, { fallback: 2 }), {
      wrapper: Wrapper,
    });
    expect(result.current).toBe(1);

    act(() => setMatch(upTo(40, 48, 64)));
    expect(result.current).toBe(2);
  });

  it("useResponsiveValue no escopo de contêiner mede o contêiner, não a tela", () => {
    stubMatchMedia(upTo(40));
    const panel = document.createElement("section");
    function Wrapper({ children }: { children: ReactNode }) {
      return (
        <ResponsiveScopeProvider scope="container" container={panel}>
          {children}
        </ResponsiveScopeProvider>
      );
    }
    const columns = { base: 1, sm: 2, md: 3 };
    // Sem caixa (jsdom), o contêiner não é medido: vale o `server` (`base`), não o `sm` da tela.
    const { result } = renderHook(() => useResponsiveValue(columns), { wrapper: Wrapper });
    expect(result.current).toBe(1);
  });
});
