import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useMediaQuery } from "./use-media-query";
import { stubMatchMedia } from "../test/match-media";

function Probe({ query }: { query: string }) {
  return <p>{useMediaQuery(query) ? "sim" : "não"}</p>;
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
