import type { ReactNode } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AppBar } from "../app-bar/app-bar";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";
import type { NavConfig } from "./nav";
import { NavList } from "./nav-list";

const exportOrders = vi.fn();

const nav: NavConfig = [
  {
    id: "site",
    items: [
      {
        id: "product",
        label: "Produto",
        layout: "panel",
        children: [
          {
            id: "orders",
            label: "Pedidos",
            href: "/pedidos",
            description: "Do carrinho à entrega.",
          },
          { id: "stock", label: "Estoque", href: "/estoque", disabled: "Só no plano Loja" },
          { id: "export", type: "action", label: "Exportar pedidos", onSelect: exportOrders },
          {
            id: "learn",
            label: "Aprender",
            children: [{ id: "guides", label: "Guias", href: "/guias" }],
          },
        ],
        featured: { title: "Novidades de dezembro", href: "/novidades" },
      },
      {
        id: "plans",
        label: "Planos",
        layout: "panel",
        disabled: "Em breve",
        children: [{ id: "store", label: "Loja", href: "/planos/loja" }],
      },
      { id: "help", label: "Ajuda", href: "/ajuda" },
    ],
  },
];

// Link sem router: o clique não navega (jsdom).
function renderLink(href: string, children: ReactNode, props: LinkRenderProps) {
  return (
    <a
      {...props}
      href={href}
      data-router=""
      onClick={(event) => {
        event.preventDefault();
        props.onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}

function At({ path, children }: { path?: string; children: ReactNode }) {
  return (
    <KitProvider linkRenderer={renderLink} currentPath={path} toaster={false}>
      {children}
    </KitProvider>
  );
}

describe('AppBar: grupo com layout "panel"', () => {
  it("o gatilho é um botão que expande e o painel traz links comuns, sem menu", async () => {
    const user = userEvent.setup();
    render(
      <At path="/pedidos/42">
        <AppBar nav={nav} />
      </At>,
    );
    const trigger = screen.getByRole("button", { name: "Produto" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    // O grupo que contém a página aberta fica marcado.
    expect(trigger).toHaveAttribute("data-active");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const current = await screen.findByRole("link", { name: /^Pedidos/ });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveAttribute("data-router");
    expect(current).toHaveTextContent("Do carrinho à entrega.");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    // O grupo de dentro vira uma coluna: a lista leva o rótulo dele como nome.
    const column = screen.getByRole("list", { name: "Aprender" });
    expect(within(column).getByRole("link", { name: "Guias" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Novidades de dezembro" })).toHaveAttribute(
      "href",
      "/novidades",
    );
  });

  it("seguir um link fecha o painel; a ação roda o onSelect e fecha", async () => {
    const user = userEvent.setup();
    render(
      <At>
        <AppBar nav={nav} />
      </At>,
    );
    const trigger = screen.getByRole("button", { name: "Produto" });
    await user.click(trigger);
    await user.click(await screen.findByRole("link", { name: /^Pedidos/ }));
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));

    await user.click(trigger);
    await user.click(await screen.findByRole("button", { name: "Exportar pedidos" }));
    expect(exportOrders).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  });

  it("o link desabilitado do painel segue focável, descrito pelo motivo, e não navega", async () => {
    const user = userEvent.setup();
    render(
      <At>
        <AppBar nav={nav} />
      </At>,
    );
    await user.click(screen.getByRole("button", { name: "Produto" }));
    const stock = await screen.findByRole("link", { name: /^Estoque/ });
    expect(stock).toHaveAttribute("aria-disabled", "true");
    expect(stock).not.toHaveAttribute("href");
    expect(stock).toHaveAccessibleDescription("Só no plano Loja");
  });

  it("o grupo desabilitado não abre e diz o motivo", async () => {
    const user = userEvent.setup();
    render(
      <At>
        <AppBar nav={nav} />
      </At>,
    );
    const plans = screen.getByRole("button", { name: /^Planos/ });
    expect(plans).toHaveAttribute("aria-disabled", "true");
    expect(plans).toHaveAccessibleDescription("Em breve");
    await user.click(plans);
    expect(screen.queryByRole("link", { name: "Loja" })).not.toBeInTheDocument();
  });

  it("Esc fecha e devolve o foco ao gatilho", async () => {
    const user = userEvent.setup();
    render(
      <At>
        <AppBar nav={nav} />
      </At>,
    );
    const trigger = screen.getByRole("button", { name: "Produto" });
    trigger.focus();
    await user.keyboard("{Enter}");
    await screen.findByRole("link", { name: /^Pedidos/ });
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    expect(trigger).toHaveFocus();
  });
});

describe('fora da AppBar, o grupo "panel" é um grupo comum', () => {
  it("na NavList abre como acordeão, com os filhos e o terceiro nível, sem a descrição", async () => {
    const user = userEvent.setup();
    render(
      <At>
        <NavList nav={nav} />
      </At>,
    );
    await user.click(screen.getByRole("button", { name: "Produto" }));
    const orders = await screen.findByRole("link", { name: "Pedidos" });
    expect(orders).toHaveAttribute("href", "/pedidos");
    expect(screen.queryByText("Do carrinho à entrega.")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Aprender" })).toBeInTheDocument();
    // O destaque é do painel: a lista não o desenha.
    expect(screen.queryByText("Novidades de dezembro")).not.toBeInTheDocument();
  });
});
