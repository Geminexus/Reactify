import type { ReactNode } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  BoxesIcon,
  FileTextIcon,
  KeyRoundIcon,
  PackageIcon,
  PlugIcon,
  ShoppingCartIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { describe, expect, it } from "vitest";

import { AppShell, type NavSection } from "./app-shell";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";

const store: NavSection[] = [
  {
    id: "main",
    items: [
      { id: "orders", label: "Pedidos", icon: <ShoppingCartIcon />, href: "/pedidos" },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "/faturas" },
    ],
  },
];

const admin: NavSection[] = [
  {
    id: "catalog",
    label: "Cadastros",
    items: [
      { id: "products", label: "Produtos", icon: <PackageIcon />, href: "/produtos" },
      { id: "stock", label: "Estoque", icon: <BoxesIcon />, href: "/estoque" },
      { id: "carriers", label: "Transportadoras", icon: <TruckIcon />, href: "/transportadoras" },
    ],
  },
  {
    id: "access",
    label: "Acesso",
    items: [
      { id: "integrations", label: "Integrações", icon: <PlugIcon />, href: "/integracoes" },
      { id: "api-keys", label: "Chaves de API", icon: <KeyRoundIcon />, href: "/chaves" },
      { id: "users", label: "Usuários", icon: <UsersIcon />, href: "/usuarios" },
    ],
  },
];

// Link sem router: o clique não navega (jsdom), só registra.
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

describe("AppShell", () => {
  it("marca o item da página aberta como atual", () => {
    render(
      <AppShell nav={store} activeId="invoices">
        <p>Conteúdo</p>
      </AppShell>,
      { wrapper: RouterLinks },
    );

    const current = screen
      .getAllByRole("link", { name: "Faturas" })
      .map((link) => link.getAttribute("aria-current"));
    expect(current.length).toBeGreaterThan(0);
    expect(current.every((value) => value === "page")).toBe(true);
    expect(
      screen
        .getAllByRole("link", { name: "Pedidos" })
        .some((link) => link.hasAttribute("aria-current")),
    ).toBe(false);
  });

  it("com até cinco itens, o celular usa a barra inferior e não tem menu", () => {
    render(
      <AppShell nav={store} activeId="invoices">
        <p>Conteúdo</p>
      </AppShell>,
      { wrapper: RouterLinks },
    );

    expect(screen.queryByRole("button", { name: "Abrir menu" })).not.toBeInTheDocument();
  });

  it("com mais de cinco itens, o menu abre e fecha ao tocar num link", async () => {
    const user = userEvent.setup();
    render(
      <AppShell nav={admin} activeId="products">
        <p>Conteúdo</p>
      </AppShell>,
      { wrapper: RouterLinks },
    );

    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    const menu = await screen.findByRole("dialog");
    await user.click(within(menu).getByRole("link", { name: "Chaves de API" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
