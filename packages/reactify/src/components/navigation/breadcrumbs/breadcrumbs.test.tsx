import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Breadcrumbs } from "./breadcrumbs";
import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";

const items = [
  { label: "Clientes", href: "/clientes" },
  { label: "Mercado Central", href: "/clientes/1" },
  { label: "Pedidos", href: "/clientes/1/pedidos" },
];

describe("Breadcrumbs", () => {
  it("o último item é a página atual, sem link", () => {
    render(<Breadcrumbs items={items} />);

    expect(screen.getByRole("link", { name: "Clientes" })).toHaveAttribute("href", "/clientes");
    expect(screen.getByText("Pedidos")).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).not.toContain(
      "/clientes/1/pedidos",
    );
  });

  it("nível do meio sem link, de rótulo curto, fica fora do Tab", async () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Clientes", href: "/clientes" },
          { label: "Mercado Central" },
          { label: "Pedidos" },
        ]}
      />,
    );

    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Clientes" })).toHaveFocus();

    // O próximo Tab sai da trilha: nem o nível do meio nem a página atual param o foco.
    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it("nível do meio sem href não é página atual", () => {
    const { container } = render(
      <Breadcrumbs
        items={[
          { label: "Clientes", href: "/clientes" },
          { label: "Mercado Central" },
          { label: "Pedidos" },
        ]}
      />,
    );

    // Só a página atual (o último nível) leva `aria-current`; o nível sem link
    // é texto, sem papel de link.
    expect(container.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
    expect(screen.getByText("Pedidos")).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("link", { name: "Mercado Central" })).not.toBeInTheDocument();
    expect(screen.getByText("Mercado Central")).toBeInTheDocument();
  });

  it("o link usa o renderer do KitProvider e mantém o href", () => {
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a href={href} data-router="1" {...props}>
            {children}
          </a>
        )}
      >
        <Breadcrumbs items={items} />
      </KitProvider>,
    );

    const link = screen.getByRole("link", { name: "Clientes" });
    expect(link).toHaveAttribute("data-router", "1");
    expect(link).toHaveAttribute("href", "/clientes");
  });
});

const longItems = [
  { label: "Início", href: "/" },
  { label: "Loja", href: "/loja" },
  { label: "Eletrônicos", href: "/loja/eletronicos" },
  { label: "Áudio", href: "/loja/eletronicos/audio" },
  { label: "Fones", href: "/loja/eletronicos/audio/fones" },
  { label: "Fone X" },
];

describe("Breadcrumbs recolhida", () => {
  it("com mais itens que maxItems, mostra o primeiro, o botão e os últimos", () => {
    render(<Breadcrumbs items={longItems} maxItems={3} />);

    expect(screen.getByText("Início")).toBeInTheDocument();
    expect(screen.getByText("Fones")).toBeInTheDocument();
    expect(screen.getByText("Fone X")).toBeInTheDocument();
    expect(screen.queryByText("Loja")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mostrar 3 níveis ocultos" })).toBeInTheDocument();
  });

  it("o botão abre um menu de links com os níveis ocultos e o Esc devolve o foco", async () => {
    const user = userEvent.setup();
    render(<Breadcrumbs items={longItems} maxItems={3} />);
    const button = screen.getByRole("button", { name: "Mostrar 3 níveis ocultos" });

    button.focus();
    await user.keyboard("{Enter}");

    const entries = await screen.findAllByRole("menuitem");
    expect(entries.map((entry) => entry.textContent)).toEqual(["Loja", "Eletrônicos", "Áudio"]);
    expect(entries.map((entry) => entry.getAttribute("href"))).toEqual([
      "/loja",
      "/loja/eletronicos",
      "/loja/eletronicos/audio",
    ]);

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(button).toHaveFocus();
  });

  it("cabendo na trilha, não desenha o botão", () => {
    render(<Breadcrumbs items={items} maxItems={3} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("maxItems menor que 2 lança erro", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<Breadcrumbs items={items} maxItems={1} />)).toThrow(
      "Breadcrumbs: maxItems",
    );
  });
});

describe("Breadcrumbs ícone, slot e props nativas", () => {
  it("o ícone fica dentro do link, antes do rótulo, e o nome do link segue o label", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Clientes", href: "/clientes", icon: <svg data-testid="ico" /> },
          { label: "Pedido", icon: <svg data-testid="ico-current" /> },
        ]}
      />,
    );

    const link = screen.getByRole("link", { name: "Clientes" });
    const icon = screen.getByTestId("ico");
    expect(link).toContainElement(icon);
    expect(link.firstElementChild).toContainElement(icon);
    expect(link.firstChild).not.toBeInstanceOf(Text);
  });

  it("a página atual também guarda o ícone dentro do próprio elemento", () => {
    render(
      <Breadcrumbs
        items={[items[0], { label: "Pedido", icon: <svg data-testid="ico-current" /> }]}
      />,
    );

    expect(screen.getByRole("link", { name: "Pedido" })).toContainElement(
      screen.getByTestId("ico-current"),
    );
  });

  it("slots.separator em função recebe o índice, a partir do 0", () => {
    const separator = vi.fn(({ index }: { index: number; item?: { label: unknown } }) => (
      <b>{`/${index}`}</b>
    ));
    render(<Breadcrumbs items={items} slots={{ separator }} />);

    expect(screen.getByText("/0")).toBeInTheDocument();
    expect(screen.getByText("/1")).toBeInTheDocument();
    expect(separator.mock.calls[0][0]).toMatchObject({ index: 0, current: false });
    expect(separator.mock.calls[0][0].item).toMatchObject({ label: "Clientes" });
  });

  it("repassa data-testid ao nav", () => {
    render(<Breadcrumbs items={items} data-testid="trilha" />);

    expect(screen.getByTestId("trilha").tagName).toBe("NAV");
  });
});

describe("Breadcrumbs classNames", () => {
  it("classNames.link chega nos links, current na página atual e a dos padrões soma", () => {
    render(
      <KitDefaults value={{ Breadcrumbs: { classNames: { current: "custom-current-defaults" } } }}>
        <Breadcrumbs
          items={items}
          className="custom-root"
          classNames={{ link: "custom-link", item: "custom-item" }}
        />
      </KitDefaults>,
    );

    expect(screen.getByRole("link", { name: "Clientes" })).toHaveClass("custom-link");
    expect(screen.getByText("Pedidos")).toHaveClass("custom-current-defaults");
    expect(screen.getByText("Pedidos")).not.toHaveClass("custom-link");
    expect(screen.getByRole("navigation")).toHaveClass("custom-root");
    expect(screen.getByRole("link", { name: "Clientes" }).closest("li")).toHaveClass("custom-item");
  });
});

describe("Breadcrumbs: rótulo em nó e itemProps", () => {
  const nodeItems = [
    { label: <b>Início</b>, textValue: "Página inicial", href: "/" },
    { label: "Clientes", href: "/clientes" },
    { label: <i>Pedido</i>, textValue: "Pedido PED-1042" },
  ];

  it("rótulo em nó dá o nome acessível pelo textValue", () => {
    render(<Breadcrumbs items={nodeItems} />);

    expect(screen.getByRole("link", { name: "Página inicial" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Pedido PED-1042" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("itemProps chega ao link, à página atual e ao link do menu, com o índice original", async () => {
    const itemProps = vi.fn((item: { label: unknown }, state: { index: number }) => ({
      "data-level": String(state.index),
    }));
    render(
      <Breadcrumbs maxItems={2} items={[...items, { label: "Pedido" }]} itemProps={itemProps} />,
    );

    expect(screen.getByRole("link", { name: "Clientes" })).toHaveAttribute("data-level", "0");
    expect(screen.getByText("Pedido")).toHaveAttribute("data-level", "3");
    await userEvent.click(screen.getByRole("button", { name: /ocultos/ }));
    expect(await screen.findByRole("menuitem", { name: "Mercado Central" })).toHaveAttribute(
      "data-level",
      "1",
    );
  });

  it("rótulo em texto e número tira o nome do conteúdo, sem aria-label (como nas ações)", () => {
    render(
      <Breadcrumbs
        items={[{ label: ["Pedido ", 1042], href: "/pedidos/1042" }, { label: "Itens" }]}
      />,
    );

    const link = screen.getByRole("link", { name: "Pedido 1042" });
    expect(link).not.toHaveAttribute("aria-label");
  });

  it("itemProps não troca o data-slot nem o aria-describedby do nível", () => {
    render(
      <Breadcrumbs
        items={items}
        itemProps={() => ({ "data-slot": "do-app", "aria-describedby": "dica-do-app" })}
      />,
    );

    const link = screen.getByRole("link", { name: "Clientes" });
    expect(link).toHaveAttribute("data-slot", "breadcrumbs-link");
    expect(link).not.toHaveAttribute("aria-describedby");
  });

  it("itemProps soma classe e encadeia o evento, mas não muda aria-current", async () => {
    const onClick = vi.fn();
    render(
      <Breadcrumbs
        items={items}
        itemProps={(_item, { current }) => ({
          className: "do-app",
          onClick,
          "aria-current": current ? undefined : "page",
        })}
      />,
    );

    const link = screen.getByRole("link", { name: "Clientes" });
    expect(link).toHaveClass("do-app");
    expect(link).not.toHaveAttribute("aria-current");
    await userEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Pedidos")).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Pedidos")).toHaveAttribute("data-current");
  });

  it("o onPointerEnter do itemProps roda no hover e o tooltip do corte segue abrindo", async () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(100);
    const onPointerEnter = vi.fn();
    render(
      <Breadcrumbs
        items={[
          { label: "Clientes com nome muito longo", href: "/clientes" },
          { label: "Pedidos" },
        ]}
        itemProps={() => ({ onPointerEnter })}
      />,
    );

    await userEvent.hover(screen.getByRole("link", { name: "Clientes com nome muito longo" }));

    expect(onPointerEnter).toHaveBeenCalled();
    expect(
      await screen.findByText("Clientes com nome muito longo", { selector: "div" }),
    ).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("os data-slot das partes chegam aos elementos, inclusive o link e a página atual", () => {
    render(
      <Breadcrumbs
        items={[{ label: "Início", href: "/", icon: <span>i</span> }, { label: "Pedidos" }]}
      />,
    );

    expect(screen.getByRole("link", { name: "Início" })).toHaveAttribute(
      "data-slot",
      "breadcrumbs-link",
    );
    expect(screen.getByText("Pedidos")).toHaveAttribute("data-slot", "breadcrumbs-current");
    expect(document.querySelector("[data-slot=breadcrumbs-icon]")).not.toBeNull();
  });

  it("rótulo em nó sem textValue avisa, sem tooltip vazio, e o nível continua visível", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Breadcrumbs items={[{ label: <b>Início</b>, href: "/" }, { label: <i>Pedidos</i> }]} />,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining("textValue"));
    expect(screen.getByText("Início")).toBeInTheDocument();
    error.mockRestore();
  });

  it("nível sem href no menu do … leva o nome acessível pelo textValue", async () => {
    render(
      <Breadcrumbs
        maxItems={2}
        items={[
          { label: "Clientes", href: "/clientes" },
          { label: <b>Seção</b>, textValue: "Seção de clientes" },
          { label: "Pedidos", href: "/pedidos" },
          { label: "Pedido" },
        ]}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: /ocultos/ }));
    expect(await screen.findByRole("menuitem", { name: "Seção de clientes" })).toBeInTheDocument();
  });
});

describe("Breadcrumbs — slots.level", () => {
  it("recebe item, índice e se é a página atual, e renderDefault devolve o nível do kit", () => {
    const level = vi.fn(
      (_vars: { index: number; current: boolean }, renderDefault: () => React.ReactNode) => (
        <span data-testid="level">{renderDefault()}</span>
      ),
    );
    render(<Breadcrumbs items={items} slots={{ level }} />);

    expect(screen.getAllByTestId("level")).toHaveLength(3);
    expect(level).toHaveBeenCalledWith(
      expect.objectContaining({ index: 2, current: true, item: items[2] }),
      expect.any(Function),
    );
    // O padrão segue: o link e a página atual são os do kit.
    expect(screen.getByRole("link", { name: "Clientes" })).toHaveAttribute("href", "/clientes");
    expect(screen.getByText("Pedidos")).toHaveAttribute("aria-current", "page");
  });

  it("o slot que não chama renderDefault troca o nível inteiro; o separador fica", () => {
    render(
      <Breadcrumbs
        items={items}
        slots={{ level: ({ item }) => <b data-testid="custom">{String(item.label)}</b> }}
      />,
    );

    expect(screen.getAllByTestId("custom").map((node) => node.textContent)).toEqual([
      "Clientes",
      "Mercado Central",
      "Pedidos",
    ]);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(document.querySelectorAll("[data-slot=breadcrumbs-separator]")).toHaveLength(2);
  });
});
