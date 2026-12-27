import type { ReactNode } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileTextIcon, ShoppingCartIcon, UsersIcon } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { BottomNav } from "./bottom-nav";
import { AppShellContext, type AppShellState } from "../app-shell/app-shell-context";
import type { NavConfig } from "../nav/nav";
import { KitDefaults } from "../../../lib/kit-defaults";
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

  it("sem ícone, a inicial é o primeiro grafema de letra, em caixa alta no locale", () => {
    const noIcon: NavConfig = [
      {
        id: "main",
        items: [
          { id: "promos", label: "🎉 ofertas", href: "/ofertas", mobile: true },
          { id: "stock", label: "écran", href: "/estoque", mobile: true },
        ],
      },
    ];
    const { container } = setup(<BottomNav nav={noIcon} />, shellState());
    // A casa do ícone: o primeiro `span` dentro do selo (`relative`).
    const initial = (href: string) =>
      container.querySelector(`a[href="${href}"] .relative > span`)?.textContent;
    expect(initial("/ofertas")).toBe("O");
    expect(initial("/estoque")).toBe("É");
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

  it("o Mais soma as pendências dos itens que ficam nele", () => {
    const badged = (pending: number): NavConfig => [
      {
        id: "main",
        items: [
          { id: "orders", label: "Pedidos", href: "/pedidos", mobile: true, badge: 5 },
          { id: "profile", label: "Perfil", href: "/perfil", badge: pending * 2 },
          { id: "favorites", label: "Favoritos", href: "/favoritos", count: 9 },
          {
            id: "admin",
            label: "Administração",
            children: [{ id: "inbox", label: "Entrada", href: "/entrada", badge: pending }],
          },
        ],
      },
    ];
    const { unmount } = setup(<BottomNav nav={badged(1)} />, shellState());
    expect(screen.getByRole("button", { name: "Mais, 3 pendentes" })).toBeInTheDocument();
    unmount();
    setup(<BottomNav nav={badged(0)} />, shellState());
    expect(screen.getByRole("button", { name: "Mais" })).toBeInTheDocument();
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

  it('o total (count) vira o selo do ícone e entra no nome sem "pendentes"', () => {
    const withTotal: NavConfig = [
      {
        id: "main",
        items: [
          {
            id: "artists",
            label: "Artistas",
            icon: <UsersIcon />,
            href: "/artistas",
            mobile: true,
            count: 12,
          },
        ],
      },
    ];
    setup(<BottomNav nav={withTotal} />, shellState());
    const link = screen.getByRole("link", { name: "Artistas, 12" });
    expect(within(link).getByText("12")).toHaveClass("bg-foreground", "text-background");
  });

  it("o rótulo aparece uma vez só no DOM (a reserva do negrito é CSS)", () => {
    setup(<BottomNav nav={nav} />, null);
    expect(screen.getAllByText("Pedidos")).toHaveLength(1);
  });

  it("ação mobile vira botão na barra e chama o onSelect", async () => {
    const onSelect = vi.fn();
    const withAction: NavConfig = [
      {
        id: "main",
        items: [
          { type: "action", id: "scan", label: "Escanear", onSelect, mobile: true },
          { id: "orders", label: "Pedidos", href: "/pedidos", mobile: true },
        ],
      },
    ];
    setup(<BottomNav nav={withAction} />, null);
    await userEvent.click(screen.getByRole("button", { name: "Escanear" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("ação desabilitada com motivo não chama o onSelect e é descrita pelo motivo", async () => {
    const onSelect = vi.fn();
    const disabledNav: NavConfig = [
      {
        id: "main",
        items: [
          {
            type: "action",
            id: "scan",
            label: "Escanear",
            onSelect,
            mobile: true,
            disabled: "Sem leitor conectado",
          },
        ],
      },
    ];
    setup(<BottomNav nav={disabledNav} />, null);
    const button = screen.getByRole("button", { name: "Escanear" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAccessibleDescription("Sem leitor conectado");
    await userEvent.click(button);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("o grupo mobile abre o menu com os filhos e a ação do menu roda", async () => {
    const onSelect = vi.fn();
    const withGroup: NavConfig = [
      {
        id: "main",
        items: [
          {
            id: "catalog",
            label: "Cadastros",
            mobile: true,
            children: [
              { id: "products", label: "Produtos", href: "/produtos" },
              { type: "action", id: "export", label: "Exportar", onSelect },
            ],
          },
        ],
      },
    ];
    setup(<BottomNav nav={withGroup} activeId="products" />, null);
    const trigger = screen.getByRole("button", { name: "Cadastros" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("data-active");
    await userEvent.click(trigger);
    expect(await screen.findByRole("menuitem", { name: "Produtos" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: "Exportar" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("o grupo desabilitado não abre e é descrito pelo motivo", async () => {
    const disabledGroup: NavConfig = [
      {
        id: "main",
        items: [
          {
            id: "catalog",
            label: "Cadastros",
            mobile: true,
            disabled: "Sem permissão",
            children: [{ id: "products", label: "Produtos", href: "/produtos" }],
          },
        ],
      },
    ];
    setup(<BottomNav nav={disabledGroup} />, null);
    const trigger = screen.getByRole("button", { name: "Cadastros" });
    expect(trigger).toHaveAccessibleDescription("Sem permissão");
    await userEvent.click(trigger);
    expect(screen.queryByRole("menuitem")).not.toBeInTheDocument();
  });

  it("o Mais aparece com sobra de qualquer tipo (ação sem mobile)", () => {
    const leftover: NavConfig = [
      {
        id: "main",
        items: [
          { id: "orders", label: "Pedidos", href: "/pedidos", mobile: true },
          { type: "action", id: "logout", label: "Sair", onSelect: () => {} },
        ],
      },
    ];
    setup(<BottomNav nav={leftover} />, shellState());
    expect(screen.getByRole("button", { name: "Mais" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sair" })).not.toBeInTheDocument();
  });

  it("o link desabilitado com motivo tem a descrição e não navega", () => {
    const disabledLink: NavConfig = [
      {
        id: "main",
        items: [
          {
            id: "invoices",
            label: "Faturas",
            href: "/faturas",
            mobile: true,
            disabled: "Plano básico",
          },
        ],
      },
    ];
    setup(<BottomNav nav={disabledLink} />, null);
    const link = screen.getByRole("link", { name: "Faturas" });
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAccessibleDescription("Plano básico");
  });

  it("itemProps chega ao link, ao botão da ação e ao do grupo, com o estado", async () => {
    const onPointerEnter = vi.fn();
    const itemProps = vi.fn((item: { id: string }) => ({
      "data-testid": `bn-${item.id}`,
      onPointerEnter: () => onPointerEnter(item.id),
    }));
    const all: NavConfig = [
      {
        id: "main",
        items: [
          { id: "orders", label: "Pedidos", href: "/pedidos", mobile: true },
          { type: "action", id: "scan", label: "Escanear", onSelect: () => {}, mobile: true },
          {
            id: "catalog",
            label: "Cadastros",
            mobile: true,
            children: [{ id: "products", label: "Produtos", href: "/produtos" }],
          },
        ],
      },
    ];
    setup(<BottomNav nav={all} activeId="orders" itemProps={itemProps} />, null);
    await userEvent.hover(screen.getByTestId("bn-orders"));
    await userEvent.hover(screen.getByTestId("bn-scan"));
    await userEvent.hover(screen.getByTestId("bn-catalog"));
    expect(onPointerEnter).toHaveBeenCalledWith("orders");
    expect(onPointerEnter).toHaveBeenCalledWith("scan");
    expect(onPointerEnter).toHaveBeenCalledWith("catalog");
    expect(itemProps).toHaveBeenCalledWith(
      expect.objectContaining({ id: "orders" }),
      expect.objectContaining({ active: true, level: 1 }),
    );
  });

  it("sem itemProps próprio, usa o navItemProps do shell; o da peça vence", () => {
    const fromShell = vi.fn(() => ({ "data-testid": "do-shell" }));
    const own = vi.fn(() => ({ "data-testid": "da-peca" }));
    const state = shellState({ nav, navItemProps: fromShell });
    const { unmount } = setup(<BottomNav />, state);
    expect(screen.getAllByTestId("do-shell")).toHaveLength(2);
    unmount();
    setup(<BottomNav itemProps={own} />, state);
    expect(screen.getAllByTestId("da-peca")).toHaveLength(2);
  });

  it("com contagem, o texto do rótulo fica uma vez só no DOM e a contagem é sufixo", () => {
    const withBadge: NavConfig = [
      {
        id: "main",
        items: [{ id: "orders", label: "Pedidos", href: "/pedidos", mobile: true, badge: 3 }],
      },
    ];
    setup(<BottomNav nav={withBadge} />, null);
    const link = screen.getByRole("link", { name: "Pedidos, 3 pendentes" });
    expect(link.textContent?.match(/Pedidos/g)).toHaveLength(1);
  });

  it("rótulo em nó com contagem leva a contagem ao nome mesmo sem textValue", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const nodeLabel: NavConfig = [
      {
        id: "main",
        items: [
          {
            id: "orders",
            label: <strong>Pedidos</strong>,
            icon: <ShoppingCartIcon />,
            href: "/pedidos",
            mobile: true,
            badge: 2,
          },
        ],
      },
    ];
    setup(<BottomNav nav={nodeLabel} />, null);
    expect(screen.getByRole("link", { name: "Pedidos, 2 pendentes" })).toBeInTheDocument();
    // O aviso de `textValue` ausente segue: a barra precisa do texto para o `data-label`.
    expect(error).toHaveBeenCalledWith(expect.stringContaining("textValue"));
    error.mockRestore();
  });

  it("shortLabel troca o rótulo na barra, que também é o nome do item", () => {
    const short: NavConfig = [
      {
        id: "main",
        items: [
          { id: "venues", label: "Onde cantar", shortLabel: "Onde", href: "/onde", mobile: true },
          {
            type: "action",
            id: "scan",
            label: "Escanear código",
            shortLabel: "Escanear",
            onSelect: () => {},
            mobile: true,
          },
          {
            id: "catalog",
            label: "Cadastros gerais",
            shortLabel: "Cadastros",
            mobile: true,
            children: [{ id: "products", label: "Produtos", href: "/produtos" }],
          },
        ],
      },
    ];
    setup(<BottomNav nav={short} />, null);
    expect(screen.getByRole("link", { name: "Onde" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Escanear" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cadastros" })).toBeInTheDocument();
    expect(screen.queryByText(/cantar/)).not.toBeInTheDocument();
  });

  it("rótulo de várias palavras mantém o nome inteiro, com o espaço entre elas", () => {
    const twoWords: NavConfig = [
      {
        id: "main",
        items: [{ id: "tax", label: "Notas fiscais", href: "/notas", mobile: true, badge: 2 }],
      },
    ];
    setup(<BottomNav nav={twoWords} />, null);
    expect(screen.getByRole("link", { name: "Notas fiscais, 2 pendentes" })).toBeInTheDocument();
  });

  it("more={false} tira o Mais mesmo com item sobrando", () => {
    setup(<BottomNav nav={nav} more={false} />, shellState());
    expect(screen.queryByRole("button", { name: "Mais" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("more vem do KitDefaults, e a prop da instância vence", () => {
    const { unmount } = setup(
      <KitDefaults value={{ BottomNav: { more: false } }}>
        <BottomNav nav={nav} />
      </KitDefaults>,
      shellState(),
    );
    expect(screen.queryByRole("button", { name: "Mais" })).not.toBeInTheDocument();
    unmount();
    setup(
      <KitDefaults value={{ BottomNav: { more: false } }}>
        <BottomNav nav={nav} more />
      </KitDefaults>,
      shellState(),
    );
    expect(screen.getByRole("button", { name: "Mais" })).toBeInTheDocument();
  });

  it("usa o mobileIcon no item inativo e o mobileActiveIcon no ativo", () => {
    const icon = (id: string) => <span data-testid={id} />;
    const iconNav: NavConfig = [
      {
        id: "main",
        items: [
          ...(["orders", "customers"] as const).map((id) => ({
            id,
            label: id,
            href: `/${id}`,
            mobile: true,
            icon: icon(`${id}-icon`),
            activeIcon: icon(`${id}-active`),
            mobileIcon: icon(`${id}-mobile`),
            mobileActiveIcon: icon(`${id}-mobile-active`),
          })),
        ],
      },
    ];
    setup(<BottomNav nav={iconNav} activeId="orders" />, shellState());
    expect(screen.getByTestId("orders-mobile-active")).toBeInTheDocument();
    expect(screen.getByTestId("customers-mobile")).toBeInTheDocument();
    for (const id of ["orders-icon", "orders-active", "orders-mobile", "customers-icon"])
      expect(screen.queryByTestId(id)).not.toBeInTheDocument();
  });
});
