import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useMediaQuery } from "../hooks/use-media-query";
import { stubMatchMedia } from "../test/match-media";
import { useBreakpoint, useDisplay } from "./use-display";

/** Casa as consultas `min-width` até os cortes dados (a tela tem esta largura). */
function upTo(...rems: number[]) {
  return (query: string) => rems.some((rem) => query === `(min-width: ${rem}rem)`);
}

describe("store da tela", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("useDisplay, useBreakpoint e useMediaQuery do mesmo corte abrem um matchMedia por corte", () => {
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

  it("useBreakpoint só renderiza de novo quando o seu corte vira", () => {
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
});
