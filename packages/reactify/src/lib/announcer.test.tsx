import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, renderHook } from "@testing-library/react";

import { matchesWidth } from "../test/match-media";
import { Dialog } from "../components/overlay/dialog/dialog";
import { useAnnounce } from "./announcer";
import { KitProvider } from "./kit-provider";

const polite = () => document.querySelector('[data-kit-announcer="polite"]') as HTMLElement;
const assertive = () => document.querySelector('[data-kit-announcer="assertive"]') as HTMLElement;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  // Cada teste começa sem regiões, como num documento novo.
  document.querySelectorAll("[data-kit-announcer]").forEach((region) => region.remove());
});

describe("useAnnounce", () => {
  it("a região existe antes do primeiro anúncio", () => {
    renderHook(() => useAnnounce());
    expect(polite()).toHaveAttribute("aria-atomic", "true");
    expect(assertive()).toHaveAttribute("aria-atomic", "true");
    expect(document.querySelectorAll('[data-kit-announcer="polite"]')).toHaveLength(1);
  });

  it("o mesmo texto duas vezes gera dois nós", () => {
    const { result } = renderHook(() => useAnnounce());
    act(() => {
      result.current("Nenhum resultado");
      result.current("Nenhum resultado");
    });
    expect(polite().children).toHaveLength(2);
    expect(polite().textContent).toBe("Nenhum resultadoNenhum resultado");
  });

  it("assertive vai para a outra região", () => {
    const { result } = renderHook(() => useAnnounce());
    act(() => result.current("Falha ao salvar", { politeness: "assertive" }));
    expect(assertive().textContent).toBe("Falha ao salvar");
    expect(polite().textContent).toBe("");
  });

  it("o nó sai depois de 7 s", () => {
    const { result } = renderHook(() => useAnnounce());
    act(() => result.current("Fatura enviada"));
    act(() => vi.advanceTimersByTime(6999));
    expect(polite().children).toHaveLength(1);
    act(() => vi.advanceTimersByTime(1));
    expect(polite().children).toHaveLength(0);
  });

  it("com o provider da raiz e o hook, há um só conjunto de regiões", () => {
    function Probe() {
      useAnnounce();
      return null;
    }
    render(
      <KitProvider>
        <Probe />
      </KitProvider>,
    );
    expect(document.querySelectorAll('[data-kit-announcer="polite"]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-kit-announcer="assertive"]')).toHaveLength(1);
  });

  it("sob um Dialog modal aberto, a região fica sem aria-hidden", () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: matchesWidth(query, 1280),
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    function Probe() {
      useAnnounce();
      return null;
    }
    render(
      <KitProvider>
        <Probe />
        <Dialog defaultOpen title="Excluir a fatura?">
          Corpo
        </Dialog>
      </KitProvider>,
    );
    for (const region of [polite(), assertive()]) {
      for (let node: Element | null = region; node; node = node.parentElement) {
        expect(node).not.toHaveAttribute("aria-hidden");
      }
    }
  });
});
