import { useState } from "react";
import { createPortal } from "react-dom";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppShell } from "../components/shell/app-shell/app-shell";
import { KitProvider } from "./kit-provider";
import { useInView, type InViewOptions } from "./use-in-view";
import { stubIntersectionObserver } from "../test/intersection-observer";
import { stubMatchMedia } from "../test/match-media";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function Sentinel({ options, label = "sentinela" }: { options?: InViewOptions; label?: string }) {
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);
  const visible = useInView(sentinel, options);
  return (
    <div ref={setSentinel} data-testid={label}>
      {visible ? "à vista" : "fora"}
    </div>
  );
}

describe("useInView", () => {
  it("vira com a entrada do observer e chama onChange antes do render", () => {
    const { intersect } = stubIntersectionObserver();
    // O texto lido dentro do `onChange` ainda é o do render anterior.
    const seen: string[] = [];
    const onChange = vi.fn(() => {
      seen.push(screen.getByTestId("sentinela").textContent ?? "");
    });
    render(<Sentinel options={{ onChange }} />);
    const sentinel = screen.getByTestId("sentinela");

    expect(sentinel).toHaveTextContent("fora");
    intersect(sentinel, true);
    intersect(sentinel, true);
    expect(sentinel).toHaveTextContent("à vista");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      true,
      expect.objectContaining({ target: sentinel }),
    );
    expect(seen).toEqual(["fora"]);
    intersect(sentinel, false);
    expect(sentinel).toHaveTextContent("fora");
  });

  it("com threshold, só conta a fração pedida à vista", () => {
    const { intersect } = stubIntersectionObserver();
    render(<Sentinel options={{ threshold: 0.5 }} />);
    const sentinel = screen.getByTestId("sentinela");

    intersect(sentinel, true, 0.2);
    expect(sentinel).toHaveTextContent("fora");
    intersect(sentinel, true, 0.6);
    expect(sentinel).toHaveTextContent("à vista");
  });

  it("once para de observar na primeira vez à vista e fica true", () => {
    const { intersect, observing } = stubIntersectionObserver();
    render(<Sentinel options={{ once: true }} />);
    const sentinel = screen.getByTestId("sentinela");

    intersect(sentinel, true);
    expect(sentinel).toHaveTextContent("à vista");
    expect(observing(sentinel)).toHaveLength(0);
  });

  it("once cumprido volta a observar quando o alvo muda", () => {
    const { intersect, observing } = stubIntersectionObserver();
    function Switchable({ second }: { second: boolean }) {
      const [first, setFirst] = useState<HTMLDivElement | null>(null);
      const [other, setOther] = useState<HTMLDivElement | null>(null);
      useInView(second ? other : first, { once: true });
      return (
        <>
          <div ref={setFirst} data-testid="primeira" />
          <div ref={setOther} data-testid="segunda" />
        </>
      );
    }
    const { rerender } = render(<Switchable second={false} />);
    intersect(screen.getByTestId("primeira"), true);
    expect(observing(screen.getByTestId("primeira"))).toHaveLength(0);

    rerender(<Switchable second />);
    expect(observing(screen.getByTestId("segunda"))).toHaveLength(1);
  });

  it("enabled: false não observa e devolve o último valor", () => {
    const { intersect, observing } = stubIntersectionObserver();
    const { rerender } = render(<Sentinel />);
    const sentinel = screen.getByTestId("sentinela");
    intersect(sentinel, true);

    rerender(<Sentinel options={{ enabled: false }} />);
    expect(observing(sentinel)).toHaveLength(0);
    expect(sentinel).toHaveTextContent("à vista");
  });

  it("a raiz padrão é o main da casca com o alvo dentro dele, e a tela com o alvo fora (portal)", () => {
    stubMatchMedia(true);
    const { observing } = stubIntersectionObserver();
    render(
      <KitProvider>
        <AppShell aria-label="Pedidos">
          <Sentinel label="dentro" />
          {createPortal(<Sentinel label="portal" />, document.body)}
        </AppShell>
      </KitProvider>,
    );
    const main = document.querySelector("main");

    expect(observing(screen.getByTestId("dentro")).map((fake) => fake.root)).toEqual([main]);
    expect(observing(screen.getByTestId("portal")).map((fake) => fake.root)).toEqual([null]);
  });

  it("root: null usa a tela mesmo dentro da casca", () => {
    stubMatchMedia(true);
    const { observing } = stubIntersectionObserver();
    render(
      <KitProvider>
        <AppShell aria-label="Pedidos">
          <Sentinel options={{ root: null }} />
        </AppShell>
      </KitProvider>,
    );

    expect(observing(screen.getByTestId("sentinela")).map((fake) => fake.root)).toEqual([null]);
  });

  it('a casca cruzando o breakpoint com scroll="document" refaz a assinatura na raiz nova', () => {
    const setMedia = stubMatchMedia(true);
    const { observing } = stubIntersectionObserver();
    render(
      <KitProvider>
        <AppShell aria-label="Pedidos" scroll="document">
          <Sentinel />
        </AppShell>
      </KitProvider>,
    );
    const sentinel = screen.getByTestId("sentinela");
    expect(observing(sentinel).map((fake) => fake.root)).toEqual([document.querySelector("main")]);

    act(() => setMedia(false));
    expect(observing(sentinel).map((fake) => fake.root)).toEqual([null]);
  });

  it("com root explícito, a troca do rolador da casca não refaz a assinatura", () => {
    const setMedia = stubMatchMedia(true);
    const { observers } = stubIntersectionObserver();
    const panel = document.createElement("div");
    render(
      <KitProvider>
        <AppShell aria-label="Pedidos" scroll="document">
          <Sentinel options={{ root: panel }} />
        </AppShell>
      </KitProvider>,
    );
    expect(observers).toHaveLength(1);

    act(() => setMedia(false));
    expect(observers).toHaveLength(1);
    expect(observers[0]!.disconnected).toBe(false);
  });
});
