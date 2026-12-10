import type { ReactNode } from "react";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PackageIcon, ShoppingCartIcon } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppBar } from "./app-bar";
import { AppShell } from "../app-shell/app-shell";
import { AppShellContext, type AppShellState } from "../app-shell/app-shell-context";
import type { NavConfig } from "../nav/nav";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";
import { stubMatchMedia } from "../../../test/match-media";

const nav: NavConfig = [
  {
    id: "sales",
    label: "Vendas",
    items: [
      { id: "orders", label: "Pedidos", icon: <ShoppingCartIcon />, href: "/pedidos", badge: 3 },
      { id: "invoices", label: "Faturas", href: "/faturas", disabled: "Sem permissão" },
    ],
  },
  {
    id: "catalog",
    label: "Cadastros",
    items: [
      {
        id: "catalog-group",
        label: "Catálogo",
        icon: <PackageIcon />,
        children: [
          { id: "products", label: "Produtos", href: "/produtos" },
          { id: "stock", label: "Estoque", href: "/estoque" },
        ],
      },
    ],
  },
];

// Link sem router, marcado para provar que a peça passou pelo `linkRenderer`.
function renderLink(href: string, children: ReactNode, props: LinkRenderProps) {
  return (
    <a {...props} href={href} data-router="">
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

function shellState(overrides: Partial<AppShellState> = {}): AppShellState {
  return {
    isMobile: false,
    open: false,
    setOpen: vi.fn(),
    hasStart: false,
    variant: "flat",
    railPinned: false,
    setRailPinned: vi.fn(),
    startHidden: false,
    setStartHidden: vi.fn(),
    startMode: null,
    setStartMode: vi.fn(),
    hasEnd: false,
    endOpen: false,
    setEndOpen: vi.fn(),
    nav: undefined,
    activeId: undefined,
    mainRef: { current: null },
    scroll: "main",
    ...overrides,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("AppBar: nav", () => {
  it("com currentPath, o link da rota tem aria-current e data-active", () => {
    render(
      <At path="/pedidos/42">
        <AppBar nav={nav} />
      </At>,
    );
    const bar = screen.getByRole("navigation", { name: "Navegação principal" });
    const link = within(bar).getByRole("link", { name: "Pedidos, 3 pendentes" });
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link).toHaveAttribute("data-active");
    expect(link).toHaveAttribute("data-router");
  });

  it("as seções viram uma fila só, sem o título da seção", () => {
    render(
      <At>
        <AppBar nav={nav} />
      </At>,
    );
    const bar = screen.getByRole("navigation");
    expect(within(bar).getAllByRole("listitem")).toHaveLength(3);
    expect(within(bar).queryByText("Vendas")).not.toBeInTheDocument();
    expect(within(bar).queryByText("Cadastros")).not.toBeInTheDocument();
  });

  it("nav=true lê a nav e o activeId do AppShell", () => {
    render(
      <At>
        <AppShellContext.Provider value={shellState({ nav, activeId: "orders" })}>
          <AppBar nav />
        </AppShellContext.Provider>
      </At>,
    );
    expect(screen.getByRole("link", { name: /Pedidos/ })).toHaveAttribute("aria-current", "page");
  });

  it("nav=true sem nav no AppShell avisa como corrigir e não desenha a fila", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <At>
        <AppBar nav brand="Acme" />
      </At>,
    );
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("AppBar: `nav`"));
  });

  it("nav própria vence a do AppShell; o ativo sai da rota, não do shell", () => {
    const own: NavConfig = [
      { id: "o", items: [{ id: "tasks", label: "Tarefas", href: "/tarefas" }] },
    ];
    render(
      <At path="/tarefas">
        <AppShellContext.Provider value={shellState({ nav, activeId: "orders" })}>
          <AppBar nav={own} />
        </AppShellContext.Provider>
      </At>,
    );
    expect(screen.queryByRole("link", { name: /Pedidos/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tarefas" })).toHaveAttribute("aria-current", "page");
  });

  it("activeId próprio vence o do AppShell com nav=true", () => {
    render(
      <At>
        <AppShellContext.Provider value={shellState({ nav, activeId: "orders" })}>
          <AppBar nav activeId="products" />
        </AppShellContext.Provider>
      </At>,
    );
    expect(screen.getByRole("link", { name: /Pedidos/ })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("button", { name: "Catálogo" })).toHaveAttribute("data-active");
  });

  it("nav só com seções vazias avisa e não desenha um nav vazio", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <At>
        <AppBar nav={[{ id: "vazia", items: [] }]} />
      </At>,
    );
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("AppBar: `nav` sem itens"));
  });

  it("segue o mobileBreakpoint do AppShell, não só o do provider", () => {
    stubMatchMedia(true);
    render(
      <At>
        <AppShell mobileBreakpoint="lg" appBar={<AppBar nav={nav} />}>
          <p>Conteúdo</p>
        </AppShell>
      </At>,
    );
    const bar = screen.getByRole("navigation", { name: "Navegação principal" });
    expect(bar).toHaveClass("max-lg:hidden");
    expect(bar).not.toHaveClass("max-md:hidden");
  });

  it("some no celular por CSS; slotProps.nav.hide troca a faixa", () => {
    const { rerender } = render(
      <At>
        <AppBar nav={nav} />
      </At>,
    );
    expect(screen.getByRole("navigation")).toHaveClass("max-md:hidden");
    rerender(
      <At>
        <AppBar nav={nav} slotProps={{ nav: { hide: { base: true, lg: false } } }} />
      </At>,
    );
    const bar = screen.getByRole("navigation");
    expect(bar).toHaveClass("max-lg:hidden");
    expect(bar).not.toHaveClass("max-md:hidden");
  });

  it("o desabilitado segue focável, descrito pelo motivo, e não navega", () => {
    render(
      <At>
        <AppBar nav={nav} />
      </At>,
    );
    const link = screen.getByRole("link", { name: "Faturas" });
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAccessibleDescription("Sem permissão");
    expect(link).not.toHaveAttribute("href");
  });

  it("a ação chama o onSelect", async () => {
    const onSelect = vi.fn();
    render(
      <At>
        <AppBar
          nav={[{ id: "s", items: [{ id: "exit", type: "action", label: "Sair", onSelect }] }]}
        />
      </At>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Sair" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("o grupo abre embaixo com a seta para baixo; Esc fecha e devolve o foco", async () => {
    const user = userEvent.setup();
    render(
      <At path="/estoque">
        <AppBar nav={nav} />
      </At>,
    );
    const group = screen.getByRole("button", { name: "Catálogo" });
    expect(group).toHaveAttribute("data-active");
    act(() => group.focus());
    await user.keyboard("{ArrowDown}");
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "Estoque" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(group).toHaveFocus();
  });

  it("classNames.navMenu chega no menu do grupo; o navItem fica só na fila", async () => {
    const user = userEvent.setup();
    render(
      <At>
        <AppBar nav={nav} classNames={{ navMenu: "menu-extra", navItem: "item-extra" }} />
      </At>,
    );
    const group = screen.getByRole("button", { name: "Catálogo" });
    expect(group).toHaveClass("item-extra");
    act(() => group.focus());
    await user.keyboard("{ArrowDown}");
    const menu = await screen.findByRole("menu");
    expect(menu).toHaveClass("menu-extra");
    expect(within(menu).getByRole("menuitem", { name: "Produtos" })).not.toHaveClass("item-extra");
  });
});

describe("AppBar: brandHref", () => {
  it("brandHref sem brand avisa como corrigir", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <At>
        <AppBar brandHref="/" title="Pedidos" />
      </At>,
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("AppBar: `brandHref` sem `brand`"));
  });

  it("a marca vira link pelo linkRenderer, com o nome da marca", () => {
    render(
      <At>
        <AppBar brand="Loja Centro" brandHref="/" />
      </At>,
    );
    const link = screen.getByRole("link", { name: "Loja Centro" });
    expect(link).toHaveAttribute("href", "/");
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveAttribute("data-slot", "app-bar-brand");
  });

  it("o logo sem texto nem alt avisa que o link fica sem nome", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <At>
        <AppBar brand={<svg aria-hidden />} brandHref="/" />
      </At>,
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining("AppBar: a marca com `brandHref`"));
  });

  it("o logo com alt dá o nome sem aviso", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <At>
        <AppBar brand={<img src="/logo.svg" alt="Loja Centro" />} brandHref="/" />
      </At>,
    );
    expect(screen.getByRole("link", { name: "Loja Centro" })).toBeInTheDocument();
    expect(error).not.toHaveBeenCalledWith(expect.stringContaining("brandHref"));
  });
});
