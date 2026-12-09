import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, renderHook, screen } from "@testing-library/react";

import { matchesWidth, stubMatchMedia } from "../test/match-media";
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
  vi.unstubAllGlobals();
  // Cada teste começa sem regiões, como num documento novo.
  document.querySelectorAll("[data-kit-announcer]").forEach((region) => region.remove());
});

describe("useAnnounce", () => {
  it("a região existe antes do primeiro anúncio", () => {
    renderHook(() => useAnnounce());
    expect(polite()).toHaveAttribute("aria-atomic", "true");
    expect(assertive()).toHaveAttribute("aria-atomic", "true");
    expect(document.querySelectorAll('[data-kit-announcer="polite"]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-kit-announcer="assertive"]')).toHaveLength(1);
  });

  it("o segundo anúncio igual entra como nó novo e a região fica com um nó só", () => {
    const { result } = renderHook(() => useAnnounce());
    act(() => result.current("Nenhum resultado"));
    const first = polite().firstElementChild;
    act(() => result.current("Nenhum resultado"));
    expect(polite().children).toHaveLength(1);
    expect(polite().firstElementChild).not.toBe(first);
    expect(polite().textContent).toBe("Nenhum resultado");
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
    stubMatchMedia((query) => matchesWidth(query, 1280));
    function Probe() {
      useAnnounce();
      return null;
    }
    const { container } = render(
      <KitProvider>
        <Probe />
        <Dialog defaultOpen title="Excluir a fatura?">
          Corpo
        </Dialog>
      </KitProvider>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    // Controle positivo: o Base UI escondeu o app, mas não as regiões.
    expect(container.closest("[aria-hidden='true'], [data-base-ui-inert]")).not.toBeNull();
    for (const region of [polite(), assertive()]) {
      for (let node: Element | null = region; node; node = node.parentElement) {
        expect(node).not.toHaveAttribute("aria-hidden");
      }
    }
  });
});
