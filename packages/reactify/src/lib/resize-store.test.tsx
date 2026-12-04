import { useState } from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ActionBar } from "../components/actions/action-bar/action-bar";
import { TruncatedText } from "../components/content/truncated-text/truncated-text";
import { useContainerDisplay } from "./use-container-display";

/**
 * `ResizeObserver` falso que conta as instâncias e entrega, a cada
 * `resize(largura)`, a mesma largura a todos os elementos observados.
 */
function stubResizeObserver() {
  const observers: Array<{ callback: ResizeObserverCallback; targets: Set<Element> }> = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      private entry: { callback: ResizeObserverCallback; targets: Set<Element> };
      constructor(callback: ResizeObserverCallback) {
        this.entry = { callback, targets: new Set() };
        observers.push(this.entry);
      }
      observe(target: Element) {
        this.entry.targets.add(target);
      }
      unobserve(target: Element) {
        this.entry.targets.delete(target);
      }
      disconnect() {
        this.entry.targets.clear();
      }
    },
  );
  const resize = (width: number) => {
    for (const { callback, targets } of observers) {
      const entries = [...targets].map(
        (target) => ({ target, contentRect: new DOMRect(0, 0, width, 40) }) as ResizeObserverEntry,
      );
      act(() => callback(entries, {} as ResizeObserver));
    }
  };
  return { instances: () => observers.length, resize };
}

afterEach(() => vi.unstubAllGlobals());

describe("store de medida", () => {
  it("dois elementos medidos usam um ResizeObserver só", () => {
    const { instances } = stubResizeObserver();
    render(
      <>
        <ActionBar
          overflowBelow={480}
          primary={{ id: "invoice", label: "Faturar pedido", onSelect: () => {} }}
          actions={[{ id: "duplicate", label: "Duplicar", onSelect: () => {} }]}
        />
        <TruncatedText text="Pedido 4521 — entrega agendada para a filial de Campinas" />
      </>,
    );

    expect(instances()).toBe(1);
  });

  it("useContainerDisplay só renderiza de novo quando o corte muda", () => {
    const { resize } = stubResizeObserver();
    let renders = 0;
    function Panel() {
      renders += 1;
      const [panel, setPanel] = useState<HTMLDivElement | null>(null);
      return <div ref={setPanel}>{useContainerDisplay(panel).name}</div>;
    }
    render(<Panel />);

    resize(700);
    expect(screen.getByText("sm")).toBeInTheDocument();
    const atSm = renders;

    resize(710);
    expect(renders).toBe(atSm);

    resize(800);
    expect(screen.getByText("md")).toBeInTheDocument();
    expect(renders).toBe(atSm + 1);
  });
});
