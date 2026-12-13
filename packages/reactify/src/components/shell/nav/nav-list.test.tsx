import type { ReactNode } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileTextIcon, PackageIcon, ShoppingCartIcon } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import type { NavConfig } from "./nav";
import { NavList, type NavListProps } from "./nav-list";
import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";
import { enUSMessages } from "../../../lib/messages/en-US";

const nav: NavConfig = [
  {
    id: "sales",
    label: "Vendas",
    items: [
      {
        id: "orders",
        label: "Pedidos",
        icon: <ShoppingCartIcon />,
        href: "/pedidos",
        badge: 3,
        "data-testid": "nav-link-pedidos",
      },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "/faturas", badge: 0 },
      {
        id: "catalog",
        label: "Cadastros",
        icon: <PackageIcon />,
        children: [
          { id: "products", label: "Produtos", href: "/produtos" },
          { id: "stock", label: "Estoque", href: "/estoque" },
        ],
      },
    ],
  },
];

// Link sem router: o clique não navega (jsdom).
function renderLink(href: string, children: ReactNode, props: LinkRenderProps) {
  return (
    <a
      href={href}
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        event.preventDefault();
      }}
    >
      {children}
    </a>
  );
}

function RouterLinks({ children }: { children: ReactNode }) {
  return <KitProvider linkRenderer={renderLink}>{children}</KitProvider>;
}

describe("NavList", () => {
  it("marca o link da página aberta como atual", () => {
    render(<NavList nav={nav} activeId="invoices" submenu="accordion" />, {
      wrapper: RouterLinks,
    });

    expect(screen.getByRole("link", { name: "Faturas" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Pedidos/ })).not.toHaveAttribute("aria-current");
  });

  it("no acordeão, o grupo do item ativo fica marcado e começa aberto", () => {
    render(<NavList nav={nav} activeId="stock" submenu="accordion" />, { wrapper: RouterLinks });

    const group = screen.getByRole("button", { name: "Cadastros" });
    expect(group).toHaveAttribute("data-active");
    expect(group).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Estoque" })).toHaveAttribute("aria-current", "page");
  });

  it("no acordeão, clicar no grupo alterna os filhos", async () => {
    const user = userEvent.setup();
    render(<NavList nav={nav} activeId="orders" submenu="accordion" />, { wrapper: RouterLinks });

    const group = screen.getByRole("button", { name: "Cadastros" });
    expect(group).not.toHaveAttribute("data-active");
    expect(group).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Produtos" })).not.toBeInTheDocument();

    await user.click(group);
    expect(group).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Produtos" })).toHaveAttribute("href", "/produtos");

    await user.click(group);
    expect(group).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "Produtos" })).not.toBeInTheDocument(),
    );
  });

  it("no flyout, foco no grupo e Enter abrem o menu; Esc fecha e devolve o foco", async () => {
    const user = userEvent.setup();
    render(<NavList nav={nav} activeId="stock" submenu="flyout" />, { wrapper: RouterLinks });

    const group = screen.getByRole("button", { name: "Cadastros" });
    expect(group).toHaveAttribute("data-active");
    act(() => group.focus());
    await user.keyboard("{Enter}");

    const menu = await screen.findByRole("menu");
    const items = within(menu).getAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["Produtos", "Estoque"]);
    const stock = within(menu).getByRole("menuitem", { name: "Estoque" });
    expect(stock).toHaveAttribute("href", "/estoque");
    expect(stock).toHaveAttribute("aria-current", "page");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(group).toHaveFocus();
  });

  it("recolhido, o rótulo sai do texto visível e vira o nome do link", () => {
    render(<NavList nav={nav} activeId="orders" submenu="accordion" collapsed />, {
      wrapper: RouterLinks,
    });

    expect(screen.getByRole("link", { name: "Faturas" })).toBeInTheDocument();
    expect(screen.queryByText("Pedidos")).not.toBeInTheDocument();
    expect(screen.queryByText("Faturas")).not.toBeInTheDocument();
  });

  it("recolhido, a contagem positiva entra no nome acessível; a zerada não", () => {
    render(<NavList nav={nav} activeId="orders" submenu="accordion" collapsed />, {
      wrapper: RouterLinks,
    });

    expect(screen.getByRole("link", { name: "Pedidos, 3 pendentes" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Faturas" })).toBeInTheDocument();
  });

  it("recolhido, a contagem do grupo entra no nome do botão, no idioma das mensagens", () => {
    const withGroupBadge: NavConfig = [
      {
        id: "stock",
        items: [
          {
            id: "deliveries",
            label: "Deliveries",
            icon: <PackageIcon />,
            badge: 1,
            children: [{ id: "late", label: "Late", href: "/deliveries/late" }],
          },
        ],
      },
    ];
    render(
      <KitProvider messages={enUSMessages}>
        <NavList nav={withGroupBadge} submenu="flyout" collapsed />
      </KitProvider>,
    );

    expect(screen.getByRole("button", { name: "Deliveries, 1 pending" })).toBeInTheDocument();
  });

  it("recolhido, o grupo abre como flyout com o rótulo dele", async () => {
    const user = userEvent.setup();
    render(<NavList nav={nav} activeId="orders" submenu="accordion" collapsed />, {
      wrapper: RouterLinks,
    });

    const group = screen.getByRole("button", { name: "Cadastros" });
    expect(screen.queryByText("Cadastros")).not.toBeInTheDocument();
    await user.click(group);

    const menu = await screen.findByRole("menu");
    expect(within(menu).getByText("Cadastros")).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "Produtos" })).toHaveAttribute(
      "href",
      "/produtos",
    );
  });

  it("recolhido, o foco no grupo mostra a dica com o rótulo, como nos links", async () => {
    const user = userEvent.setup();
    render(<NavList nav={nav} activeId="orders" submenu="flyout" collapsed />, {
      wrapper: RouterLinks,
    });

    expect(screen.queryByText("Cadastros")).not.toBeInTheDocument();
    await user.tab();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Cadastros" })).toHaveFocus();

    const tip = await screen.findByText("Cadastros");
    expect(tip.closest("[data-slot=tooltip]")).not.toBeNull();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("recolher e expandir não tira o foco do link nem do grupo", () => {
    const { rerender } = render(
      <NavList nav={nav} activeId="orders" submenu="flyout" collapsed />,
      { wrapper: RouterLinks },
    );

    const link = screen.getByRole("link", { name: "Faturas" });
    act(() => link.focus());
    rerender(<NavList nav={nav} activeId="orders" submenu="flyout" />);
    expect(screen.getByRole("link", { name: "Faturas" })).toHaveFocus();

    const group = screen.getByRole("button", { name: "Cadastros" });
    act(() => group.focus());
    rerender(<NavList nav={nav} activeId="orders" submenu="flyout" collapsed />);
    expect(screen.getByRole("button", { name: "Cadastros" })).toHaveFocus();
  });

  it("o data-testid do item chega no link", () => {
    render(<NavList nav={nav} activeId="orders" submenu="accordion" />, { wrapper: RouterLinks });

    const link = screen.getByTestId("nav-link-pedidos");
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/pedidos");
  });

  it("aberto, a contagem entra no nome como no recolhido e na BottomNav", () => {
    render(<NavList nav={nav} activeId="orders" submenu="accordion" />, { wrapper: RouterLinks });

    expect(screen.getByRole("link", { name: "Pedidos, 3 pendentes" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Faturas" })).toBeInTheDocument();
  });

  it("aberto, a contagem do grupo também entra no nome do botão", () => {
    const withGroupBadge: NavConfig = [
      {
        id: "stock",
        items: [
          {
            id: "deliveries",
            label: "Entregas",
            icon: <PackageIcon />,
            badge: 2,
            children: [{ id: "late", label: "Atrasadas", href: "/entregas/atrasadas" }],
          },
        ],
      },
    ];
    render(<NavList nav={withGroupBadge} submenu="accordion" />, { wrapper: RouterLinks });

    expect(screen.getByRole("button", { name: "Entregas, 2 pendentes" })).toBeInTheDocument();
  });

  it("mostra a contagem positiva e omite a zerada", () => {
    render(<NavList nav={nav} activeId="orders" submenu="accordion" />, { wrapper: RouterLinks });

    expect(within(screen.getByRole("link", { name: /Pedidos/ })).getByText("3")).toBeVisible();
    expect(screen.getByRole("link", { name: "Faturas" })).toHaveTextContent(/^Faturas$/);
  });
});

describe("NavList total (count)", () => {
  const withTotal: NavConfig = [
    {
      id: "main",
      items: [
        { id: "artists", label: "Artistas", icon: <PackageIcon />, href: "/artistas", count: 12 },
      ],
    },
  ];

  it('o total entra no nome acessível sem "pendentes"', () => {
    render(<NavList nav={withTotal} />, { wrapper: RouterLinks });

    expect(screen.getByRole("link", { name: "Artistas, 12" })).toBeInTheDocument();
  });

  it("na lista, o total é um número discreto, sem pílula, na cor do item", () => {
    render(<NavList nav={withTotal} />, { wrapper: RouterLinks });

    const total = within(screen.getByRole("link", { name: "Artistas, 12" })).getByText("12");
    expect(total).toHaveClass("text-count");
    expect(total.className).not.toMatch(/\b(bg-|rounded-|text-foreground)/);
  });

  it("classNames.count chega no total, com o estado do item", () => {
    render(
      <NavList
        nav={withTotal}
        activeId="artists"
        classNames={{ count: ({ active }) => (active ? "count-active" : "count-idle") }}
      />,
      { wrapper: RouterLinks },
    );

    expect(screen.getByText("12")).toHaveClass("count-active");
  });
});

describe("NavList customização", () => {
  it("classNames chegam na navegação, no rótulo da seção e nos itens", () => {
    render(
      <NavList
        nav={nav}
        activeId="orders"
        submenu="accordion"
        label="Menu da loja"
        classNames={{ nav: "custom-nav", sectionLabel: "custom-section", item: "custom-item" }}
      />,
      { wrapper: RouterLinks },
    );

    expect(screen.getByRole("navigation", { name: "Menu da loja" })).toHaveClass("custom-nav");
    expect(screen.getByText("Vendas")).toHaveClass("custom-section");
    expect(screen.getByRole("link", { name: "Faturas" })).toHaveClass("custom-item");
    expect(screen.getByRole("button", { name: "Cadastros" })).toHaveClass("custom-item");
  });
});

describe("NavList itens opcionais", () => {
  const extras: NavConfig = [
    {
      id: "extras",
      items: [
        { id: "plain", label: "Sem ícone", href: "/sem-icone" },
        { id: "off", label: "Em breve", href: "/em-breve", disabled: true },
        { id: "help", label: "Ajuda", href: "https://ajuda.exemplo.com", target: "_blank" },
      ],
    },
  ];

  it("link sem ícone não reserva casa vazia para ele", () => {
    render(<NavList nav={extras} submenu="accordion" />, { wrapper: RouterLinks });

    const plain = screen.getByRole("link", { name: "Sem ícone" });
    expect(plain).toHaveTextContent("Sem ícone");
    expect(plain.querySelector("[data-slot=icon-slot]")).toBeNull();
  });

  it("link com ícone mantém a casa do ícone", () => {
    render(<NavList nav={nav} submenu="accordion" />, { wrapper: RouterLinks });

    const link = screen.getByRole("link", { name: "Faturas" });
    expect(link.querySelector("[data-slot=icon-slot]")).not.toBeNull();
  });

  it("item desabilitado tem aria-disabled e não navega nem chama o renderer", async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    function Tracking({ children }: { children: ReactNode }) {
      return (
        <KitProvider
          linkRenderer={(href, content, props) => {
            calls.push(href);
            return renderLink(href, content, props);
          }}
        >
          {children}
        </KitProvider>
      );
    }
    render(<NavList nav={extras} submenu="accordion" />, { wrapper: Tracking });

    const off = screen.getByText("Em breve").closest("[aria-disabled]") as HTMLElement;
    expect(off).toHaveAttribute("aria-disabled", "true");
    expect(off).not.toHaveAttribute("href");
    expect(calls).not.toContain("/em-breve");
    await user.click(off);
    act(() => off.focus());
    expect(off).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(window.location.pathname).not.toBe("/em-breve");
    expect(calls).not.toContain("/em-breve");
  });

  it("target _blank soma rel noopener noreferrer", () => {
    render(<NavList nav={extras} submenu="accordion" />, { wrapper: RouterLinks });

    const help = screen.getByRole("link", { name: "Ajuda" });
    expect(help).toHaveAttribute("target", "_blank");
    expect(help).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("link", { name: "Sem ícone" })).not.toHaveAttribute("rel");
  });

  it("a ação é um botão que chama onSelect, aberta e recolhida", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const withAction: NavConfig = [
      { id: "end", items: [{ type: "action", id: "logout", label: "Sair", onSelect }] },
    ];
    const { rerender } = render(<NavList nav={withAction} submenu="accordion" />, {
      wrapper: RouterLinks,
    });

    await user.click(screen.getByRole("button", { name: "Sair" }));
    expect(onSelect).toHaveBeenCalledTimes(1);

    rerender(<NavList nav={withAction} submenu="accordion" collapsed />);
    await user.click(screen.getByRole("button", { name: "Sair" }));
    expect(onSelect).toHaveBeenCalledTimes(2);
  });
});

describe("NavList, item ativo pela rota", () => {
  function AtPath({ path, children }: { path: string; children: ReactNode }) {
    return (
      <KitProvider linkRenderer={renderLink} currentPath={path}>
        {children}
      </KitProvider>
    );
  }

  it("sem activeId, o currentPath marca o link da página aberta", () => {
    render(
      <AtPath path="/pedidos/42">
        <NavList nav={nav} submenu="accordion" />
      </AtPath>,
    );
    expect(screen.getByRole("link", { name: /Pedidos/ })).toHaveAttribute("aria-current", "page");
  });

  it("sem activeId, o grupo que contém o filho do currentPath fica marcado", () => {
    render(
      <AtPath path="/estoque">
        <NavList nav={nav} submenu="accordion" />
      </AtPath>,
    );
    expect(screen.getByRole("button", { name: "Cadastros" })).toHaveAttribute("data-active");
    expect(screen.getByRole("link", { name: "Estoque" })).toHaveAttribute("aria-current", "page");
  });

  it("mudar o currentPath para um filho de grupo fechado abre o grupo", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <AtPath path="/pedidos">
        <NavList nav={nav} submenu="accordion" />
      </AtPath>,
    );
    expect(screen.queryByRole("link", { name: "Estoque" })).not.toBeInTheDocument();

    rerender(
      <AtPath path="/estoque">
        <NavList nav={nav} submenu="accordion" />
      </AtPath>,
    );
    expect(screen.getByRole("link", { name: "Estoque" })).toHaveAttribute("aria-current", "page");

    // A pessoa ainda pode fechar o grupo depois.
    await user.click(screen.getByRole("button", { name: "Cadastros" }));
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "Estoque" })).not.toBeInTheDocument(),
    );
  });

  it("o activeId explícito vence o currentPath", () => {
    render(
      <AtPath path="/pedidos">
        <NavList nav={nav} activeId="invoices" submenu="accordion" />
      </AtPath>,
    );
    expect(screen.getByRole("link", { name: "Faturas" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Pedidos/ })).not.toHaveAttribute("aria-current");
  });

  it("o provider aninhado herda o currentPath do de fora", () => {
    render(
      <AtPath path="/faturas">
        <KitProvider>
          <NavList nav={nav} submenu="accordion" />
        </KitProvider>
      </AtPath>,
    );
    expect(screen.getByRole("link", { name: "Faturas" })).toHaveAttribute("aria-current", "page");
  });

  it("disabled com motivo descreve o link e nunca leva aria-current", () => {
    const withReason: NavConfig = [
      {
        id: "s",
        items: [
          { id: "orders", label: "Pedidos", href: "/pedidos", disabled: "Sem permissão" },
          { id: "invoices", label: "Faturas", href: "/faturas" },
        ],
      },
    ];
    render(
      <AtPath path="/pedidos">
        <NavList nav={withReason} activeId="orders" submenu="accordion" />
      </AtPath>,
    );
    const link = screen.getByRole("link", { name: "Pedidos" });
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).not.toHaveAttribute("aria-current");
    expect(link).toHaveAccessibleDescription("Sem permissão");
    expect(screen.getByRole("link", { name: "Faturas" })).not.toHaveAccessibleDescription();
  });

  it("filho desabilitado não chama o linkRenderer e _blank leva rel", () => {
    const calls: string[] = [];
    const spy = (href: string, children: ReactNode, props: LinkRenderProps) => {
      calls.push(href);
      return renderLink(href, children, props);
    };
    const group: NavConfig = [
      {
        id: "s",
        items: [
          {
            id: "catalog",
            label: "Cadastros",
            children: [
              { id: "products", label: "Produtos", href: "/produtos", disabled: "Em breve" },
              { id: "docs", label: "Manual", href: "/manual", target: "_blank" },
            ],
          },
        ],
      },
    ];
    render(
      <KitProvider linkRenderer={spy}>
        <NavList nav={group} activeId="docs" submenu="accordion" />
      </KitProvider>,
    );
    const products = screen.getByRole("link", { name: "Produtos" });
    expect(products).toHaveAttribute("aria-disabled", "true");
    expect(products).toHaveAccessibleDescription("Em breve");
    expect(calls).not.toContain("/produtos");
    expect(screen.getByRole("link", { name: "Manual" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });
});

describe("NavList com estado nas classes", () => {
  it("o item recebe { active, disabled } em link, link desabilitado e grupo", () => {
    const stateNav: NavConfig = [
      {
        id: "sales",
        label: "Vendas",
        items: [
          { id: "orders", label: "Pedidos", href: "/pedidos" },
          { id: "invoices", label: "Faturas", href: "/faturas", disabled: "Em manutenção" },
          {
            id: "catalog",
            label: "Cadastros",
            children: [{ id: "stock", label: "Estoque", href: "/estoque" }],
          },
        ],
      },
    ];
    const classNames: NavListProps["classNames"] = {
      item: ({ active, disabled }) =>
        active ? "item-ativo" : disabled ? "item-bloqueado" : "item-comum",
    };
    const { rerender } = render(
      <NavList nav={stateNav} activeId="orders" classNames={classNames} />,
      { wrapper: RouterLinks },
    );
    expect(screen.getByRole("link", { name: "Pedidos" })).toHaveClass("item-ativo");
    expect(screen.getByRole("link", { name: "Faturas" })).toHaveClass("item-bloqueado");
    expect(screen.getByRole("button", { name: "Cadastros" })).toHaveClass("item-comum");

    rerender(<NavList nav={stateNav} activeId="stock" classNames={classNames} />);
    expect(screen.getByRole("link", { name: "Pedidos" })).toHaveClass("item-comum");
    expect(screen.getByRole("button", { name: "Cadastros" })).toHaveClass("item-ativo");
    expect(screen.getByRole("link", { name: "Estoque" })).toHaveClass("item-ativo");
  });
});

describe("NavList, terceiro nível", () => {
  const deepNav: NavConfig = [
    {
      id: "operation",
      items: [
        {
          id: "catalog",
          label: "Cadastros",
          icon: <PackageIcon />,
          children: [
            { id: "products", label: "Produtos", href: "/produtos" },
            {
              id: "prices",
              label: "Preços",
              children: [
                { id: "price-lists", label: "Tabelas de preço", href: "/precos/tabelas" },
                { id: "promotions", label: "Promoções", href: "/precos/promocoes" },
              ],
            },
          ],
        },
      ],
    },
  ];

  it("no acordeão, o neto da rota abre o grupo e o subgrupo, os dois marcados", () => {
    render(
      <KitProvider linkRenderer={renderLink} currentPath="/precos/promocoes">
        <NavList nav={deepNav} submenu="accordion" />
      </KitProvider>,
    );

    expect(screen.getByRole("button", { name: "Cadastros" })).toHaveAttribute("data-active");
    const prices = screen.getByRole("button", { name: "Preços" });
    expect(prices).toHaveAttribute("data-active");
    expect(prices).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Promoções" })).toHaveAttribute("aria-current", "page");
  });

  it("no flyout, a seta abre o subgrupo e o Esc volta só um nível", async () => {
    const user = userEvent.setup();
    render(<NavList nav={deepNav} activeId="promotions" submenu="flyout" />, {
      wrapper: RouterLinks,
    });

    act(() => screen.getByRole("button", { name: "Cadastros" }).focus());
    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    const prices = within(menu).getByRole("menuitem", { name: "Preços" });
    expect(prices).toHaveAttribute("aria-haspopup", "menu");
    expect(prices).toHaveAttribute("data-active");
    act(() => prices.focus());
    await user.keyboard("{ArrowRight}");

    const submenu = await waitFor(() => {
      const menus = screen.getAllByRole("menu");
      expect(menus).toHaveLength(2);
      return menus[1];
    });
    const promotions = within(submenu).getByRole("menuitem", { name: "Promoções" });
    expect(promotions).toHaveAttribute("href", "/precos/promocoes");
    expect(promotions).toHaveAttribute("aria-current", "page");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(1));
    expect(prices).toHaveFocus();
  });
});

describe("NavList: contagem formatada", () => {
  const withBadge = (badge: number): NavConfig => [
    {
      id: "sales",
      items: [{ id: "orders", label: "Pedidos", href: "/pedidos", badge }],
    },
  ];

  it("acima de 99 mostra 99+ e o nome acessível mantém o número exato", () => {
    render(<NavList nav={withBadge(1284)} />, { wrapper: RouterLinks });

    expect(screen.getByRole("link", { name: "Pedidos, 1.284 pendentes" })).toBeInTheDocument();
    expect(screen.getByText("99+")).toBeInTheDocument();
    // O selo visível (não o `sr-only`) não leva o número sem teto.
    expect(screen.getByText("99+").textContent).not.toContain("1.284");
  });

  it("até 99 mostra o número", () => {
    render(<NavList nav={withBadge(42)} />, { wrapper: RouterLinks });

    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("recolhido, o selo também tem o teto", () => {
    render(<NavList nav={withBadge(1284)} collapsed />, { wrapper: RouterLinks });

    expect(screen.getByText("99+")).toBeInTheDocument();
  });
});

describe("NavList, ação em todos os níveis", () => {
  const withActions = (onSelect: () => void, disabled?: boolean | string): NavConfig => [
    {
      id: "s",
      items: [
        {
          id: "account",
          label: "Conta",
          children: [
            { id: "profile", label: "Perfil", href: "/perfil" },
            { type: "action", id: "switch", label: "Trocar de loja", onSelect, disabled },
            {
              id: "more",
              label: "Mais",
              children: [
                { type: "action", id: "export", label: "Exportar pedidos", onSelect, disabled },
              ],
            },
          ],
        },
      ],
    },
  ];

  it("no acordeão, a ação do 2º e a do 3º nível chamam onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<NavList nav={withActions(onSelect)} activeId="profile" />, { wrapper: RouterLinks });

    await user.click(screen.getByRole("button", { name: "Trocar de loja" }));
    await user.click(screen.getByRole("button", { name: "Mais" }));
    await user.click(screen.getByRole("button", { name: "Exportar pedidos" }));

    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it("no flyout, a ação do 2º e a do 3º nível chamam onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<NavList nav={withActions(onSelect)} submenu="flyout" />, { wrapper: RouterLinks });

    await user.click(screen.getByRole("button", { name: "Conta" }));
    await user.click(await screen.findByRole("menuitem", { name: "Trocar de loja" }));
    expect(onSelect).toHaveBeenCalledTimes(1);

    act(() => screen.getByRole("button", { name: "Conta" }).focus());
    await user.keyboard("{Enter}");
    const more = await screen.findByRole("menuitem", { name: "Mais" });
    act(() => more.focus());
    await user.keyboard("{ArrowRight}");
    const exportItem = await screen.findByRole("menuitem", { name: "Exportar pedidos" });
    act(() => exportItem.focus());
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it("a ação desabilitada com motivo não chama onSelect e é descrita pelo motivo", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<NavList nav={withActions(onSelect, "Sem permissão")} activeId="profile" />, {
      wrapper: RouterLinks,
    });

    const action = screen.getByRole("button", { name: "Trocar de loja" });
    expect(action).toHaveAttribute("aria-disabled", "true");
    expect(action).toHaveAccessibleDescription("Sem permissão");
    await user.click(action);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("a ação de topo aceita badge e disabled", async () => {
    const onSelect = vi.fn();
    const config: NavConfig = [
      {
        id: "e",
        items: [
          { type: "action", id: "a", label: "Aprovar", badge: 4, onSelect, disabled: "Nada" },
        ],
      },
    ];
    render(<NavList nav={config} />, { wrapper: RouterLinks });

    const action = screen.getByRole("button", { name: /Aprovar/ });
    expect(action).toHaveAttribute("aria-disabled", "true");
    expect(action).toHaveAccessibleName("Aprovar, 4 pendentes");
  });

  it("o grupo desabilitado não abre e é descrito pelo motivo", async () => {
    const user = userEvent.setup();
    const config: NavConfig = [
      {
        id: "g",
        items: [
          {
            id: "grp",
            label: "Relatórios",
            disabled: "Plano básico",
            children: [{ id: "c", label: "Vendas", href: "/vendas" }],
          },
        ],
      },
    ];
    render(<NavList nav={config} />, { wrapper: RouterLinks });

    const group = screen.getByRole("button", { name: "Relatórios" });
    await user.click(group);
    expect(group).toHaveAttribute("aria-disabled", "true");
    expect(group).toHaveAttribute("aria-expanded", "false");
    expect(group).toHaveAccessibleDescription("Plano básico");
  });
});

describe("NavList, rótulo em nó e onSelect", () => {
  it("rótulo em nó usa o textValue no nome do rail", () => {
    const config: NavConfig = [
      {
        id: "s",
        items: [
          {
            id: "o",
            label: (
              <>
                Pedidos <em>novo</em>
              </>
            ),
            textValue: "Pedidos",
            href: "/pedidos",
            badge: 2,
          },
        ],
      },
    ];
    render(<NavList nav={config} collapsed />, { wrapper: RouterLinks });

    expect(screen.getByRole("link", { name: "Pedidos, 2 pendentes" })).toBeInTheDocument();
  });

  it("no rail, o monograma sai do shortLabel; o nome segue o rótulo inteiro", () => {
    const config: NavConfig = [
      {
        id: "s",
        items: [
          { id: "h", label: "Página inicial", shortLabel: "Início", href: "/" },
          {
            type: "action",
            id: "a",
            label: "Novo pedido",
            shortLabel: "Criar",
            onSelect: () => {},
          },
          {
            id: "g",
            label: "Cadastros gerais",
            shortLabel: "Base",
            children: [{ id: "p", label: "Produtos", href: "/produtos" }],
          },
        ],
      },
    ];
    render(<NavList nav={config} submenu="flyout" collapsed />, { wrapper: RouterLinks });

    expect(screen.getByRole("link", { name: "Página inicial" })).toHaveTextContent("I");
    expect(screen.getByRole("button", { name: "Novo pedido" })).toHaveTextContent("C");
    expect(screen.getByRole("button", { name: "Cadastros gerais" })).toHaveTextContent("B");
  });

  it("rótulo em nó sem textValue gera console.error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const config: NavConfig = [
      { id: "s", items: [{ id: "x", label: <b>Clientes</b>, href: "/clientes" }] },
    ];
    render(<NavList nav={config} />, { wrapper: RouterLinks });

    expect(error).toHaveBeenCalledWith(expect.stringContaining("textValue"));
    error.mockRestore();
  });

  it("onSelect do link roda no clique e não no desabilitado", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const blocked = vi.fn();
    const config: NavConfig = [
      {
        id: "s",
        items: [
          { id: "a", label: "Faturas", href: "/faturas", onSelect },
          { id: "b", label: "Entregas", href: "/entregas", onSelect: blocked, disabled: true },
        ],
      },
    ];
    render(<NavList nav={config} />, { wrapper: RouterLinks });

    await user.click(screen.getByRole("link", { name: "Faturas" }));
    await user.click(screen.getByText("Entregas"));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(blocked).not.toHaveBeenCalled();
  });
});

describe("NavList, itemProps e props nativas", () => {
  it("itemProps chega ao linkRenderer com evento e data-*; o kit vence o aria-current", async () => {
    const user = userEvent.setup();
    const onPointerEnter = vi.fn();
    const onSelect = vi.fn();
    const order: string[] = [];
    const config: NavConfig = [
      {
        id: "s",
        items: [
          {
            id: "a",
            label: "Faturas",
            href: "/faturas",
            onSelect: () => order.push("select"),
          },
        ],
      },
    ];
    render(
      <NavList
        nav={config}
        activeId="a"
        itemProps={(item, state) => ({
          "aria-current": "false",
          "data-preload": item.id,
          "data-level": String(state.level),
          onPointerEnter,
          onClick: () => {
            order.push("itemProps");
            onSelect();
          },
        })}
      />,
      { wrapper: RouterLinks },
    );

    const link = screen.getByRole("link", { name: "Faturas" });
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link).toHaveAttribute("data-preload", "a");
    expect(link).toHaveAttribute("data-level", "1");
    await user.hover(link);
    expect(onPointerEnter).toHaveBeenCalled();
    await user.click(link);
    expect(order).toEqual(["select", "itemProps"]);
  });

  it("itemProps vale no botão do grupo e da ação", () => {
    const config: NavConfig = [
      {
        id: "s",
        items: [
          { id: "g", label: "Grupo", children: [{ id: "c", label: "Filho", href: "/c" }] },
          { type: "action", id: "x", label: "Sair", onSelect: () => {} },
        ],
      },
    ];
    render(<NavList nav={config} itemProps={(item) => ({ "data-probe": item.id })} />, {
      wrapper: RouterLinks,
    });

    expect(screen.getByRole("button", { name: "Grupo" })).toHaveAttribute("data-probe", "g");
    expect(screen.getByRole("button", { name: "Sair" })).toHaveAttribute("data-probe", "x");
  });

  it("props nativas e eventos chegam ao <nav>", async () => {
    const user = userEvent.setup();
    const onPointerEnter = vi.fn();
    render(<NavList nav={nav} data-testid="raiz" id="menu" onPointerEnter={onPointerEnter} />, {
      wrapper: RouterLinks,
    });

    const root = screen.getByTestId("raiz");
    expect(root.tagName).toBe("NAV");
    expect(root).toHaveAttribute("id", "menu");
    await user.hover(root);
    expect(onPointerEnter).toHaveBeenCalled();
  });
});

describe("NavList, revisão do contrato", () => {
  it("itemProps não marca aria-current nem data-active num item inativo", () => {
    const config: NavConfig = [
      { id: "s", items: [{ id: "a", label: "Faturas", href: "/faturas" }] },
    ];
    render(
      <NavList
        nav={config}
        itemProps={() => ({ "aria-current": "page", "data-active": "", "data-disabled": "" })}
      />,
      { wrapper: RouterLinks },
    );

    const link = screen.getByRole("link", { name: "Faturas" });
    expect(link).not.toHaveAttribute("aria-current");
    expect(link).not.toHaveAttribute("data-active");
    expect(link).not.toHaveAttribute("data-disabled");
  });

  it("o motivo do desabilitado abre no toque", async () => {
    const config: NavConfig = [
      { id: "s", items: [{ id: "a", label: "Faturas", href: "/faturas", disabled: "Sem acesso" }] },
    ];
    render(<NavList nav={config} />, { wrapper: RouterLinks });

    fireEvent.pointerUp(screen.getByRole("link", { name: "Faturas" }), { pointerType: "touch" });

    // O motivo existe oculto na descrição; aberto, ele aparece também na dica.
    await waitFor(() => expect(screen.getAllByText("Sem acesso")).toHaveLength(2));
  });

  it("o onPointerEnter do itemProps não apaga o cancelamento do fechar do flyout", async () => {
    const user = userEvent.setup();
    const config: NavConfig = [
      {
        id: "s",
        items: [{ id: "g", label: "Grupo", children: [{ id: "c", label: "Filho", href: "/c" }] }],
      },
    ];
    render(
      <NavList nav={config} submenu="flyout" itemProps={() => ({ onPointerEnter: () => {} })} />,
      {
        wrapper: RouterLinks,
      },
    );

    const group = screen.getByRole("button", { name: "Grupo" });
    await user.hover(group);
    const menu = await screen.findByRole("menu");
    fireEvent.pointerLeave(menu);
    fireEvent.pointerEnter(group);
    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(screen.queryByRole("menu")).toBeInTheDocument();
  });

  describe("ícone do item ativo", () => {
    const iconNav: NavConfig = [
      {
        id: "main",
        items: [
          {
            id: "orders",
            label: "Pedidos",
            href: "/pedidos",
            icon: <span data-testid="orders-icon" />,
            activeIcon: <span data-testid="orders-active-icon" />,
          },
        ],
      },
    ];

    it("o item ativo mostra o activeIcon no lugar do icon", () => {
      render(
        <RouterLinks>
          <NavList nav={iconNav} activeId="orders" />
        </RouterLinks>,
      );
      expect(screen.getByTestId("orders-active-icon")).toBeInTheDocument();
      expect(screen.queryByTestId("orders-icon")).not.toBeInTheDocument();
    });

    it("activeIcon: false na chave NavList dos padrões mantém o icon no ativo", () => {
      render(
        <RouterLinks>
          <KitDefaults value={{ NavList: { activeIcon: false } }}>
            <NavList nav={iconNav} activeId="orders" />
          </KitDefaults>
        </RouterLinks>,
      );
      expect(screen.getByTestId("orders-icon")).toBeInTheDocument();
      expect(screen.queryByTestId("orders-active-icon")).not.toBeInTheDocument();
    });
  });
});
