import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileTextIcon, ShoppingCartIcon, UsersIcon } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { BOTTOM_NAV_INSET, BottomNav } from "./bottom-nav";
import { AppShellContext, type AppShellState } from "../app-shell/app-shell-context";
import type { NavConfig } from "../nav/nav";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";

const nav: NavConfig = [
  {
    id: "main",
    items: [
      {
        id: "orders",
        label: "Pedidos",
        icon: <ShoppingCartIcon />,
        href: "/pedidos",
        mobile: true,
      },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "/clientes", mobile: true },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "/faturas" },
    ],
  },
];

function renderLink(href: string, children: ReactNode, props: LinkRenderProps) {
  return (
    <a href={href} {...props} onClick={(event) => event.preventDefault()}>
      {children}
    </a>
  );
}

function shellState(overrides: Partial<AppShellState> = {}): AppShellState {
  return {
    isMobile: true,
    open: false,
    setOpen: vi.fn(),
    hasStart: true,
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

function setup(ui: ReactNode, state: AppShellState | null) {
  return render(
    // Sem o Toaster do provider: o teste confere que a BottomNav não desenha nada.
    <KitProvider linkRenderer={renderLink} toaster={false}>
      <AppShellContext.Provider value={state}>{ui}</AppShellContext.Provider>
    </KitProvider>,
  );
}

describe("BottomNav", () => {
  it("sem nav própria nem da casca, avisa no console e não desenha nada", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = setup(<BottomNav label="Atalhos do aviso" />, shellState());
    expect(container).toBeEmptyDOMElement();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("BottomNav"));
    error.mockRestore();
  });

  it("sem nav própria, usa a nav e o activeId da casca", () => {
    render(
      <KitProvider linkRenderer={renderLink}>
        <AppShellContext.Provider value={shellState({ nav, activeId: "customers" })}>
          <BottomNav />
        </AppShellContext.Provider>
      </KitProvider>,
    );
    expect(screen.getByRole("link", { name: "Clientes" })).toHaveAttribute("aria-current", "page");
  });

  it("mostra só os links mobile, em uma navegação nomeada", () => {
    setup(<BottomNav nav={nav} />, shellState());
    expect(screen.getByRole("navigation", { name: "Navegação principal" })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.queryByRole("link", { name: "Faturas" })).not.toBeInTheDocument();
  });

  it("aceita rótulo próprio", () => {
    setup(<BottomNav nav={nav} label="Atalhos" />, shellState());
    expect(screen.getByRole("navigation", { name: "Atalhos" })).toBeInTheDocument();
  });

  it("com drawer start e item sobrando, Mais abre o menu", async () => {
    const state = shellState();
    setup(<BottomNav nav={nav} />, state);
    await userEvent.click(screen.getByRole("button", { name: "Mais" }));
    expect(state.setOpen).toHaveBeenCalledWith(true);
  });

  it("Mais anuncia o diálogo que abre e se a drawer está aberta", () => {
    const { rerender } = setup(<BottomNav nav={nav} />, shellState());
    const more = screen.getByRole("button", { name: "Mais" });
    expect(more).toHaveAttribute("aria-haspopup", "dialog");
    expect(more).toHaveAttribute("aria-expanded", "false");

    rerender(
      <KitProvider linkRenderer={renderLink}>
        <AppShellContext.Provider value={shellState({ open: true })}>
          <BottomNav nav={nav} />
        </AppShellContext.Provider>
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Mais" })).toHaveAttribute("aria-expanded", "true");
  });

  it("sem item sobrando não há Mais", () => {
    const all: NavConfig = [
      { id: "main", items: nav[0].items.map((item) => ({ ...item, mobile: true })) },
    ];
    setup(<BottomNav nav={all} />, shellState());
    expect(screen.queryByRole("button", { name: "Mais" })).not.toBeInTheDocument();
  });

  it("sem drawer start ou fora do shell não há Mais", () => {
    const { unmount } = setup(<BottomNav nav={nav} />, shellState({ hasStart: false }));
    expect(screen.queryByRole("button", { name: "Mais" })).not.toBeInTheDocument();
    unmount();
    setup(<BottomNav nav={nav} />, null);
    expect(screen.queryByRole("button", { name: "Mais" })).not.toBeInTheDocument();
  });

  it("marca o ativo com aria-current e repassa data-testid", () => {
    setup(<BottomNav nav={nav} activeId="customers" data-testid="bottom" />, shellState());
    expect(screen.getByRole("link", { name: "Clientes" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Pedidos" })).not.toHaveAttribute("aria-current");
    expect(screen.getByTestId("bottom")).toBeInTheDocument();
  });

  it("classNames chega em item e more", () => {
    setup(
      <BottomNav nav={nav} classNames={{ item: "custom-item", more: "custom-more" }} />,
      shellState(),
    );
    expect(screen.getByRole("link", { name: "Pedidos" })).toHaveClass("custom-item");
    expect(screen.getByRole("button", { name: "Mais" })).toHaveClass("custom-more");
  });

  it("a contagem do selo entra no nome acessível do link", () => {
    const withBadge: NavConfig = [
      {
        id: "main",
        items: [{ id: "orders", label: "Pedidos", href: "/pedidos", mobile: true, badge: 3 }],
      },
    ];
    setup(<BottomNav nav={withBadge} />, null);
    expect(screen.getByRole("link", { name: "Pedidos, 3 pendentes" })).toBeInTheDocument();
  });

  it("exporta a folga que o shell reserva", () => {
    expect(BOTTOM_NAV_INSET).toBe("calc(var(--spacing) * 20 + env(safe-area-inset-bottom))");
  });
});
