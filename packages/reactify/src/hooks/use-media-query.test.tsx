import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useMediaQuery } from "./use-media-query";

function Probe({ query }: { query: string }) {
  return <p>{useMediaQuery(query) ? "sim" : "não"}</p>;
}

/** matchMedia falso: guarda os ouvintes para disparar `change` à mão. */
function stubMatchMedia(initial: boolean) {
  const listeners = new Set<() => void>();
  let matches = initial;
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return matches;
    },
    media: query,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }));
  return (next: boolean) => {
    matches = next;
    for (const listener of listeners) listener();
  };
}

describe("useMediaQuery", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lê o valor atual da consulta", () => {
    stubMatchMedia(true);
    render(<Probe query="(min-width: 48rem)" />);
    expect(screen.getByText("sim")).toBeInTheDocument();
  });

  it("re-renderiza quando a consulta muda", () => {
    const change = stubMatchMedia(true);
    render(<Probe query="(min-width: 48rem)" />);
    act(() => change(false));
    expect(screen.getByText("não")).toBeInTheDocument();
  });

  it("sem matchMedia dá false", () => {
    vi.stubGlobal("matchMedia", undefined);
    render(<Probe query="(min-width: 48rem)" />);
    expect(screen.getByText("não")).toBeInTheDocument();
  });
});
