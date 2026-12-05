import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

describe("Card clicável e carregando", () => {
  it("href vira um link só, nomeado pelo título", () => {
    render(
      <Card title="Caneca de cerâmica 350 ml" subtitle="R$ 39,90" href="/produtos/caneca">
        Cerâmica terracota, vai ao micro-ondas.
      </Card>,
    );
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("Caneca de cerâmica 350 ml");
    expect(links[0]).toHaveAttribute("href", "/produtos/caneca");
  });

  it("ação dentro do cartão com href não navega", async () => {
    const onAdd = vi.fn();
    render(
      <Card
        title="Caneca de cerâmica 350 ml"
        href="/produtos/caneca"
        headerActions={<button type="button">Favoritar</button>}
        actions={
          <button type="button" onClick={onAdd}>
            Adicionar
          </button>
        }
      >
        conteúdo
      </Card>,
    );
    const link = screen.getByRole("link", { name: "Caneca de cerâmica 350 ml" });
    const add = screen.getByRole("button", { name: "Adicionar" });
    await userEvent.click(add);
    expect(onAdd).toHaveBeenCalledTimes(1);
    // As ações ficam fora do link: o clique nelas não vira navegação.
    expect(link).not.toContainElement(add);
    expect(link).not.toContainElement(screen.getByRole("button", { name: "Favoritar" }));
  });

  it("loading marca aria-busy e anuncia", () => {
    const { rerender } = render(
      <Card title="Entregas de hoje" data-testid="raiz" loading>
        42
      </Card>,
    );
    expect(screen.getByTestId("raiz")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("progressbar", { name: "Carregando" })).toBeInTheDocument();

    rerender(
      <Card title="Entregas de hoje" data-testid="raiz">
        42
      </Card>,
    );
    expect(screen.getByTestId("raiz")).not.toHaveAttribute("aria-busy");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("href sem title avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Card href="/produtos/caneca">conteúdo</Card>);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`href` sem `title`"));
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    error.mockRestore();
  });
});
