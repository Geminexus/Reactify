import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";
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

describe("Tabs aba ativa", () => {
  it("com a primeira aba desabilitada, a primeira habilitada começa ativa", () => {
    render(
      <Tabs
        label="Seções do pedido"
        tabs={[
          { value: "summary", label: "Resumo", disabled: true },
          { value: "items", label: "Itens" },
        ]}
      />,
    );

    expect(screen.getByRole("tab", { name: "Itens" })).toHaveAttribute("aria-selected", "true");
  });

  it("defaultValue abre na aba pedida e a pessoa segue podendo trocar", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    render(<Tabs label="Seções do pedido" tabs={orderTabs} defaultValue="payment" />);
    expect(screen.getByRole("tab", { name: "Pagamento" })).toHaveAttribute("aria-selected", "true");

    await user.click(screen.getByRole("tab", { name: "Entrega" }));

    expect(screen.getByRole("tab", { name: "Entrega" })).toHaveAttribute("aria-selected", "true");
  });

  it("defaultValue de aba desabilitada ou inexistente avisa e cai na primeira habilitada", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Tabs
        label="Seções do pedido"
        defaultValue="no-such-tab"
        tabs={[
          { value: "summary", label: "Resumo", disabled: true },
          { value: "items", label: "Itens" },
        ]}
      />,
    );

    expect(screen.getByRole("tab", { name: "Itens" })).toHaveAttribute("aria-selected", "true");
    expect(error).toHaveBeenCalledWith(expect.stringContaining("Tabs.defaultValue"));
  });
});

const linkTabs: TabConfig[] = [
  { value: "summary", label: "Resumo", href: "/pedidos/42", exact: true },
  { value: "items", label: "Itens", href: "/pedidos/42/itens" },
  { value: "payment", label: "Pagamento", href: "/pedidos/42/pagamento" },
];

describe("Tabs com href", () => {
  it("ativa a aba pela rota do KitProvider", () => {
    Element.prototype.scrollIntoView = vi.fn();
    const { rerender } = render(
      <KitProvider currentPath="/pedidos/42/itens">
        <Tabs label="Seções do pedido" tabs={linkTabs} />
      </KitProvider>,
    );
    expect(screen.getByRole("tab", { name: "Itens" })).toHaveAttribute("aria-selected", "true");

    rerender(
      <KitProvider currentPath="/pedidos/42">
        <Tabs label="Seções do pedido" tabs={linkTabs} />
      </KitProvider>,
    );
    expect(screen.getByRole("tab", { name: "Resumo" })).toHaveAttribute("aria-selected", "true");
  });

  it("com a rota numa aba que não é a primeira, clicar na primeira avisa onValueChange", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <KitProvider
        currentPath="/pedidos/42/itens"
        linkRenderer={(href, children, props) => (
          <a
            href={href}
            {...props}
            onClick={(event) => {
              event.preventDefault();
              props.onClick?.(event);
            }}
          >
            {children}
          </a>
        )}
      >
        <Tabs label="Seções do pedido" tabs={linkTabs} onValueChange={onValueChange} />
      </KitProvider>,
    );

    await user.click(screen.getByRole("tab", { name: "Resumo" }));

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith("summary");
  });

  it("value controlado vence a rota", () => {
    render(
      <KitProvider currentPath="/pedidos/42/itens">
        <Tabs label="Seções do pedido" tabs={linkTabs} value="payment" />
      </KitProvider>,
    );

    expect(screen.getByRole("tab", { name: "Pagamento" })).toHaveAttribute("aria-selected", "true");
  });

  it("sem currentPath, clicar troca a aba e desenha o link pelo linkRenderer", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const linkRenderer = vi.fn((href: string, children: ReactNode, props: LinkRenderProps) => (
      <a
        href={href}
        data-router="1"
        {...props}
        onClick={(event) => {
          event.preventDefault();
          props.onClick?.(event);
        }}
      >
        {children}
      </a>
    ));
    render(
      <KitProvider linkRenderer={linkRenderer}>
        <Tabs label="Seções do pedido" tabs={linkTabs} onValueChange={onValueChange} />
      </KitProvider>,
    );

    expect(linkRenderer).toHaveBeenCalledWith(
      "/pedidos/42/itens",
      expect.anything(),
      expect.anything(),
    );
    const items = screen.getByRole("tab", { name: "Itens" });
    expect(items).toHaveAttribute("href", "/pedidos/42/itens");
    expect(items).toHaveAttribute("data-router", "1");

    await user.click(items);

    expect(items).toHaveAttribute("aria-selected", "true");
    expect(onValueChange).toHaveBeenCalledWith("items");
  });

  it("no teclado, as setas percorrem as abas com link e Enter ou Espaço escolhem a aba", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a
            href={href}
            {...props}
            onClick={(event) => {
              event.preventDefault();
              props.onClick?.(event);
            }}
          >
            {children}
          </a>
        )}
      >
        <Tabs label="Seções do pedido" tabs={linkTabs} onValueChange={onValueChange} />
      </KitProvider>,
    );

    await user.tab();
    expect(screen.getByRole("tab", { name: "Resumo" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    const items = screen.getByRole("tab", { name: "Itens" });
    expect(items).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(items).toHaveAttribute("aria-selected", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("items");

    // Espaço ativa a aba como em qualquer aba; num `<a>` tratado como botão
    // nativo, o navegador não faz nada com ele.
    await user.keyboard("{ArrowRight}");
    const payment = screen.getByRole("tab", { name: "Pagamento" });
    expect(payment).toHaveFocus();
    await user.keyboard(" ");
    expect(payment).toHaveAttribute("aria-selected", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("payment");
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
