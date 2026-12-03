import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Tabs, type TabConfig } from "./tabs";

/**
 * O jsdom não faz layout: as medidas da lista (largura visível, largura do
 * conteúdo e posição da rolagem) entram por dublê dos getters do elemento.
 */
function stubListMetrics({
  clientWidth,
  scrollWidth,
  scrollLeft = 0,
}: {
  clientWidth: number;
  scrollWidth: number;
  scrollLeft?: number;
}) {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(clientWidth);
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scrollWidth);
  return vi.spyOn(HTMLElement.prototype, "scrollLeft", "get").mockReturnValue(scrollLeft);
}

// O jsdom não implementa a rolagem programática: os testes que a observam
// trocam os métodos, e eles voltam ao original depois.
const originalScrollBy = HTMLElement.prototype.scrollBy;
const originalScrollIntoView = Element.prototype.scrollIntoView;

afterEach(() => {
  HTMLElement.prototype.scrollBy = originalScrollBy;
  Element.prototype.scrollIntoView = originalScrollIntoView;
  vi.restoreAllMocks();
});

const orderTabs: TabConfig[] = [
  { value: "summary", label: "Resumo" },
  { value: "items", label: "Itens", count: 1284 },
  { value: "payment", label: "Pagamento" },
  { value: "shipping", label: "Entrega" },
  { value: "history", label: "Histórico" },
];

describe("Tabs", () => {
  it("com a lista maior que o contêiner, mostra só o botão de próximas abas no início", () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 800 });
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    expect(screen.getByRole("button", { name: "Próximas abas" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Abas anteriores" })).not.toBeInTheDocument();
  });

  it("sem estouro, não mostra botões de rolar", () => {
    stubListMetrics({ clientWidth: 800, scrollWidth: 800 });
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    expect(screen.queryByRole("button", { name: "Próximas abas" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Abas anteriores" })).not.toBeInTheDocument();
  });

  it("abas novas que passam a não caber fazem o botão de próximas aparecer", () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 390 });
    const { rerender } = render(<Tabs label="Seções do pedido" tabs={orderTabs.slice(0, 2)} />);
    expect(screen.queryByRole("button", { name: "Próximas abas" })).not.toBeInTheDocument();

    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(800);
    rerender(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    expect(screen.getByRole("button", { name: "Próximas abas" })).toBeInTheDocument();
  });

  it("rolada até o fim, troca o botão de próximas pelo de anteriores", () => {
    const scrollLeft = stubListMetrics({ clientWidth: 390, scrollWidth: 800 });
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    scrollLeft.mockReturnValue(410);
    fireEvent.scroll(screen.getByRole("tablist", { name: "Seções do pedido" }));

    expect(screen.getByRole("button", { name: "Abas anteriores" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Próximas abas" })).not.toBeInTheDocument();
  });

  it("o botão de próximas abas rola a lista para a frente", async () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 800 });
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    const user = userEvent.setup();
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    await user.click(screen.getByRole("button", { name: "Próximas abas" }));

    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: expect.any(Number) }));
    expect(scrollBy.mock.calls[0][0].left).toBeGreaterThan(0);
  });

  it("o contador, formatado, entra no nome acessível da aba", () => {
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    expect(screen.getByRole("tab", { name: "Itens, 1.284" })).toBeInTheDocument();
  });

  it("trocar de aba traz a aba ativa para a vista só na horizontal mais próxima", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const user = userEvent.setup();
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);
    expect(scrollIntoView).not.toHaveBeenCalled();

    await user.click(screen.getByRole("tab", { name: "Histórico" }));

    expect(scrollIntoView).toHaveBeenCalledWith({ inline: "nearest", block: "nearest" });
    expect(scrollIntoView.mock.contexts.at(-1)).toBe(
      screen.getByRole("tab", { name: "Histórico" }),
    );
  });
});

describe("Tabs classNames", () => {
  it("classNames.tab chega em cada aba e defaults.Tabs.classNames.panel no painel ativo", () => {
    render(
      <KitDefaults value={{ Tabs: { classNames: { panel: "custom-panel-defaults" } } }}>
        <Tabs
          label="Seções do pedido"
          tabs={[
            { value: "summary", label: "Resumo", content: "Dados do pedido" },
            { value: "items", label: "Itens", content: "Lista de itens" },
          ]}
          classNames={{ tab: "custom-tab" }}
        />
      </KitDefaults>,
    );

    expect(screen.getByRole("tab", { name: "Resumo" })).toHaveClass("custom-tab");
    expect(screen.getByRole("tab", { name: "Itens" })).toHaveClass("custom-tab");
    expect(screen.getByRole("tabpanel")).toHaveClass("custom-panel-defaults");
  });

  it("classNames.count chega só na contagem e className na raiz", () => {
    render(
      <Tabs
        label="Seções do pedido"
        tabs={[{ value: "items", label: "Itens", count: 12, content: "Lista de itens" }]}
        className="custom-root"
        classNames={{ count: "custom-count", list: "custom-list" }}
      />,
    );

    expect(screen.getByText("12")).toHaveClass("custom-count");
    expect(screen.getByRole("tablist")).toHaveClass("custom-list");
    expect(screen.getByRole("tabpanel").parentElement).toHaveClass("custom-root");
  });
});
