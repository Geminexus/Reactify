import type { ReactNode } from "react";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileTextIcon, PackageIcon, ShoppingCartIcon } from "lucide-react";
import { describe, expect, it } from "vitest";

import type { NavConfig } from "./nav";
import { NavList } from "./nav-list";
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
    <a href={href} {...props} onClick={(event) => event.preventDefault()}>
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
    expect(tip.closest("[data-slot=tooltip-content]")).not.toBeNull();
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
