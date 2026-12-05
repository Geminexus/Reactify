import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Card } from "./card";
import { ActionBar } from "../../actions/action-bar/action-bar";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Card como seção", () => {
  it("com headingLevel, expõe region nomeada e heading do nível", () => {
    render(
      <Card title="Itens" headingLevel={3}>
        conteúdo
      </Card>,
    );
    expect(screen.getByRole("region", { name: "Itens" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Itens" })).toBeInTheDocument();
  });

  it("sem headingLevel, não há region", () => {
    render(<Card title="Itens">conteúdo</Card>);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("headerActions fica no cabeçalho e recebe classNames.headerActions", () => {
    render(
      <Card
        title="Itens"
        headerActions={<button>Adicionar item</button>}
        classNames={{ headerActions: "custom-header-actions" }}
      >
        conteúdo
      </Card>,
    );
    const button = screen.getByRole("button", { name: "Adicionar item" });
    const container = button.parentElement as HTMLElement;
    expect(container).toHaveClass("custom-header-actions");
    expect(within(container.parentElement as HTMLElement).getByText("Itens")).toBeInTheDocument();
  });

  it("ActionBar no headerActions não recolhe: a caixa das ações tem o tamanho delas", () => {
    // A caixa do cabeçalho mede o conteúdo: a barra se vê estreita (200px) e,
    // com o padrão 360, recolheria sempre.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        callback: ResizeObserverCallback;
        constructor(callback: ResizeObserverCallback) {
          this.callback = callback;
        }
        observe(target: Element) {
          this.callback(
            [{ target, contentRect: { width: 200 } } as unknown as ResizeObserverEntry],
            this as unknown as ResizeObserver,
          );
        }
        unobserve() {}
        disconnect() {}
      },
    );
    render(
      <Card
        title="Pedido PED-1042"
        headerActions={
          <ActionBar
            primaryAction={{ id: "invoice", label: "Faturar", onSelect: vi.fn() }}
            actions={[{ id: "edit", label: "Editar", onSelect: vi.fn() }]}
          />
        }
      >
        conteúdo
      </Card>,
    );

    expect(screen.getByRole("button", { name: "Editar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mais ações" })).not.toBeInTheDocument();
  });

  it("sem headingLevel, preserva o aria-labelledby do consumidor", () => {
    render(
      <Card title="Itens" aria-labelledby="externo" data-testid="raiz">
        conteúdo
      </Card>,
    );
    expect(screen.getByTestId("raiz")).toHaveAttribute("aria-labelledby", "externo");
  });

  it("repassa props nativas à raiz", () => {
    render(<Card data-testid="raiz">conteúdo</Card>);
    expect(screen.getByTestId("raiz")).toHaveTextContent("conteúdo");
  });
});
