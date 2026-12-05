import { StrictMode, useState } from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ActionBar } from "../components/actions/action-bar/action-bar";
import { TruncatedText } from "../components/content/truncated-text/truncated-text";
import { useContainerDisplay, useElementSize, useResponsiveValue } from "./use-container-display";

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

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("store de medida", () => {
  it("dois elementos medidos usam um ResizeObserver só", () => {
    const { instances } = stubResizeObserver();
    render(
      <>
        <ActionBar
          overflowBelow={480}
          primaryAction={{ id: "invoice", label: "Faturar pedido", onSelect: () => {} }}
          actions={[{ id: "duplicate", label: "Duplicar", onSelect: () => {} }]}
        />
        <TruncatedText text="Pedido 4521 — entrega agendada para a filial de Campinas" />
      </>,
    );

    expect(instances()).toBe(1);
  });

  it("useContainerDisplay só renderiza de novo quando o breakpoint muda", () => {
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

  it("elemento sem caixa (jsdom, sem aviso) não conta como medido", () => {
    function Panel() {
      const [panel, setPanel] = useState<HTMLDivElement | null>(null);
      const { name, measured } = useContainerDisplay(panel);
      return <div ref={setPanel}>{`${name} ${measured ? "medido" : "sem medida"}`}</div>;
    }
    render(<Panel />);

    expect(screen.getByText("xl sem medida")).toBeInTheDocument();
  });

  it("o alvo que vira null volta ao valor de antes da medida", () => {
    const { resize } = stubResizeObserver();
    function Panel({ watch }: { watch: boolean }) {
      const [panel, setPanel] = useState<HTMLDivElement | null>(null);
      const { name, measured } = useContainerDisplay(watch ? panel : null);
      return <div ref={setPanel}>{`${name} ${measured ? "medido" : "sem medida"}`}</div>;
    }
    const { rerender } = render(<Panel watch />);
    resize(800);
    expect(screen.getByText("md medido")).toBeInTheDocument();

    rerender(<Panel watch={false} />);
    expect(screen.getByText("xl sem medida")).toBeInTheDocument();
  });

  it("useElementSize mede a content box, com aviso do observer e sem ele", () => {
    const { resize } = stubResizeObserver();
    vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([
      new DOMRect(0, 0, 320, 120),
    ] as unknown as DOMRectList);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(320);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(120);
    function Box() {
      const [box, setBox] = useState<HTMLDivElement | null>(null);
      const size = useElementSize(box);
      return (
        <div ref={setBox} style={{ padding: "10px" }}>
          {size ? `${size.width}×${size.height}` : "sem medida"}
        </div>
      );
    }
    render(<Box />);
    // Primeira leitura, sem entrada: o client menos o padding.
    expect(screen.getByText("300×100")).toBeInTheDocument();

    resize(500);
    expect(screen.getByText("500×40")).toBeInTheDocument();
  });

  it("useResponsiveValue pelo contêiner vale o server até medir e depois o breakpoint dele", () => {
    const { resize } = stubResizeObserver();
    function Grid() {
      const [panel, setPanel] = useState<HTMLDivElement | null>(null);
      const columns = useResponsiveValue({ base: 1, sm: 2, md: 3 }, { container: panel });
      return <div ref={setPanel}>{`colunas ${columns}`}</div>;
    }
    render(<Grid />);
    expect(screen.getByText("colunas 1")).toBeInTheDocument();

    resize(900);
    expect(screen.getByText("colunas 3")).toBeInTheDocument();
  });

  it("no StrictMode, o observer compartilhado termina sem nada observado", () => {
    const observed = new Set<Element>();
    let disconnected = 0;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe(target: Element) {
          observed.add(target);
        }
        unobserve(target: Element) {
          observed.delete(target);
        }
        disconnect() {
          disconnected += 1;
          observed.clear();
        }
      },
    );
    function Panel() {
      const [panel, setPanel] = useState<HTMLDivElement | null>(null);
      return <div ref={setPanel}>{useContainerDisplay(panel).name}</div>;
    }
    const { unmount } = render(
      <StrictMode>
        <Panel />
      </StrictMode>,
    );
    expect(observed.size).toBe(1);

    unmount();
    expect(observed.size).toBe(0);
    expect(disconnected).toBeGreaterThan(0);
  });
});
