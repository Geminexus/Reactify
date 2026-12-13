import { createRef, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileTextIcon, PackageIcon, ShoppingCartIcon } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubMatchMedia } from "../../../test/match-media";
import { breakpointQuery } from "../../../lib/breakpoints";
import { ResponsiveScopeProvider } from "../../../lib/responsive-scope";

import { Drawer } from "./drawer";
import { AppBar } from "../app-bar/app-bar";
import { AppShell } from "../app-shell/app-shell";
import { AppShellContext, useAppShell, type AppShellState } from "../app-shell/app-shell-context";
import type { NavConfig } from "../nav/nav";
import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";

const nav: NavConfig = [
  {
    id: "sales",
    label: "Vendas",
    items: [
      { id: "orders", label: "Pedidos", icon: <ShoppingCartIcon />, href: "/pedidos" },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "/faturas" },
      {
        id: "catalog",
        label: "Cadastros",
        icon: <PackageIcon />,
        children: [{ id: "products", label: "Produtos", href: "/produtos" }],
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

function shellState(overrides: Partial<AppShellState> = {}): AppShellState {
  return {
    isMobile: true,
    open: true,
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

// Contrato de tipos: as props e o `ref` são os de `HTMLElement` (o `aside`
// ou o painel da temporária). A função nunca roda; só o compilador a lê.
export function drawerTypeContract() {
  return (
    <>
      <Drawer location="end" ref={createRef<HTMLElement>()} id="detalhes" tabIndex={-1}>
        Pedido 1042
      </Drawer>
      {/* @ts-expect-error a raiz não é link: sem `href` */}
      <Drawer href="/pedidos">Pedido 1042</Drawer>
    </>
  );
}

describe("Drawer permanente", () => {
  it("a end lê --drawer-end-width (sem ela, a --drawer-width); a start, só a --drawer-width", () => {
    render(
      <>
        <Drawer nav={nav} label="Menu da loja" />
        <Drawer location="end" label="Detalhes do pedido">
          Pedido 1042
        </Drawer>
      </>,
    );

    expect(screen.getByRole("complementary", { name: "Menu da loja" })).toHaveClass(
      "w-(--drawer-width)",
    );
    expect(screen.getByRole("complementary", { name: "Detalhes do pedido" })).toHaveClass(
      "w-[var(--drawer-end-width,var(--drawer-width))]",
    );
  });

  it("é uma região complementar com a navegação nomeada, o header e o footer", () => {
    render(
      <Drawer
        nav={nav}
        label="Menu da loja"
        header={<span>Loja Centro</span>}
        footer={<span>Ana Souza</span>}
        data-testid="drawer-loja"
      />,
      { wrapper: RouterLinks },
    );

    const drawer = screen.getByRole("complementary");
    expect(screen.getByTestId("drawer-loja")).toBe(drawer);
    const navigation = within(drawer).getByRole("navigation", { name: "Menu da loja" });
    expect(within(navigation).getByRole("link", { name: "Pedidos" })).toHaveAttribute(
      "href",
      "/pedidos",
    );
    expect(within(drawer).getByText("Loja Centro")).toBeInTheDocument();
    expect(within(drawer).getByText("Ana Souza")).toBeInTheDocument();
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
  });

  it("sem label, a navegação usa o nome padrão das mensagens", () => {
    render(<Drawer nav={nav} />, { wrapper: RouterLinks });

    expect(screen.getByRole("navigation", { name: "Navegação principal" })).toBeInTheDocument();
  });

  it("a região complementar tem nome: o label, o padrão das mensagens ou o aria-label", () => {
    const { rerender } = render(<Drawer nav={nav} label="Menu da loja" />, {
      wrapper: RouterLinks,
    });
    expect(screen.getByRole("complementary", { name: "Menu da loja" })).toBeInTheDocument();

    rerender(<Drawer nav={nav} />);
    expect(screen.getByRole("complementary", { name: "Navegação principal" })).toBeInTheDocument();

    rerender(<Drawer nav={nav} label="Menu da loja" aria-label="Lateral da loja" />);
    expect(screen.getByRole("complementary", { name: "Lateral da loja" })).toBeInTheDocument();
  });

  it("no rail, a região complementar também tem o nome do label", () => {
    render(<Drawer mode="rail" nav={nav} label="Menu da loja" />, { wrapper: RouterLinks });
    expect(screen.getByRole("complementary", { name: "Menu da loja" })).toBeInTheDocument();
  });
});

describe("Drawer temporária", () => {
  it("com defaultOpen, mostra o diálogo com o título; Esc fecha", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Drawer
        mode="temporary"
        defaultOpen
        nav={nav}
        label="Menu da loja"
        onOpenChange={onOpenChange}
      />,
      { wrapper: RouterLinks },
    );

    expect(screen.getByRole("dialog", { name: "Menu da loja" })).toBeInTheDocument();
    await user.keyboard("{Escape}");

    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("clicar num link da nav fecha", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Drawer mode="temporary" defaultOpen nav={nav} onOpenChange={onOpenChange} />, {
      wrapper: RouterLinks,
    });

    await user.click(screen.getByRole("link", { name: "Faturas" }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("clicar numa ação da nav chama onSelect uma vez e fecha", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const withAction: NavConfig = [
      { id: "end", items: [{ type: "action", id: "logout", label: "Sair", onSelect }] },
    ];
    render(<Drawer mode="temporary" defaultOpen nav={withAction} />, { wrapper: RouterLinks });

    await user.click(screen.getByRole("button", { name: "Sair" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("clicar numa ação desabilitada não chama onSelect nem fecha", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const withAction: NavConfig = [
      {
        id: "end",
        items: [{ type: "action", id: "logout", label: "Sair", onSelect, disabled: "Sem sessão" }],
      },
    ];
    render(<Drawer mode="temporary" defaultOpen nav={withAction} />, { wrapper: RouterLinks });

    await user.click(screen.getByRole("button", { name: "Sair" }));

    expect(onSelect).not.toHaveBeenCalled();
    // O fechamento é assíncrono (animação de saída): espera um tempo antes de afirmar.
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("Ctrl, ⌘ ou Shift + clique num link (nova aba ou janela) não fecha", () => {
    const onOpenChange = vi.fn();
    render(<Drawer mode="temporary" defaultOpen nav={nav} onOpenChange={onOpenChange} />, {
      wrapper: RouterLinks,
    });

    const link = screen.getByRole("link", { name: "Faturas" });
    fireEvent.click(link, { ctrlKey: true });
    fireEvent.click(link, { metaKey: true });
    fireEvent.click(link, { shiftKey: true });

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("clicar num link do conteúdo livre também fecha", async () => {
    const user = userEvent.setup();
    render(
      <Drawer mode="temporary" location="end" defaultOpen label="Detalhes do pedido">
        <a href="/clientes/7" onClick={(event) => event.preventDefault()}>
          Ver cliente
        </a>
      </Drawer>,
    );

    await user.click(screen.getByRole("link", { name: "Ver cliente" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("closable por breakpoint esconde o X e, sem header, a linha do topo", () => {
    render(
      <Drawer mode="temporary" defaultOpen label="Detalhes" closable={{ mobile: false }}>
        Conteúdo
      </Drawer>,
    );

    const close = document.querySelector('[data-slot="drawer-close"]');
    const row = document.querySelector('[data-slot="drawer-header"]');
    expect(close?.className).toContain("hidden");
    expect(row?.className).toContain("hidden");
  });
});

describe("Drawer rail", () => {
  it("o botão alterna o nome entre Fixar menu e Soltar menu, sem aria-pressed", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Drawer mode="rail" nav={nav} onOpenChange={onOpenChange} />, {
      wrapper: RouterLinks,
    });

    const toggle = screen.getByRole("button", { name: "Fixar menu" });
    expect(toggle).not.toHaveAttribute("aria-pressed");
    expect(toggle).not.toHaveAttribute("data-pinned");
    await user.click(toggle);

    expect(onOpenChange).toHaveBeenCalledWith(true);
    const unpin = screen.getByRole("button", { name: "Soltar menu" });
    expect(unpin).toHaveFocus();
    expect(unpin).not.toHaveAttribute("aria-pressed");
    expect(unpin).toHaveAttribute("data-pinned");
  });

  it("recolhido mostra só os ícones; o hover traz os rótulos e a saída os tira", () => {
    render(<Drawer mode="rail" nav={nav} />, { wrapper: RouterLinks });

    const drawer = screen.getByRole("complementary");
    expect(screen.queryByText("Pedidos")).not.toBeInTheDocument();

    fireEvent.pointerEnter(drawer);
    expect(screen.getByText("Pedidos")).toBeInTheDocument();

    fireEvent.pointerLeave(drawer);
    expect(screen.queryByText("Pedidos")).not.toBeInTheDocument();
  });

  it("o foco dentro traz os rótulos; o foco fora da drawer os tira", () => {
    render(
      <>
        <Drawer mode="rail" nav={nav} />
        <button type="button">Novo pedido</button>
      </>,
      { wrapper: RouterLinks },
    );

    act(() => screen.getByRole("link", { name: "Faturas" }).focus());
    expect(screen.getByText("Pedidos")).toBeInTheDocument();

    act(() => screen.getByRole("button", { name: "Novo pedido" }).focus());
    expect(screen.queryByText("Pedidos")).not.toBeInTheDocument();
  });

  it("o foco que chega num grupo do acordeão continua nele quando o rail expande", () => {
    const groupFirst: NavConfig = [{ id: "stock", items: [nav[0].items[2], nav[0].items[0]] }];
    render(<Drawer mode="rail" nav={groupFirst} submenu="accordion" />, {
      wrapper: RouterLinks,
    });

    act(() => screen.getByRole("button", { name: "Cadastros" }).focus());

    expect(screen.getByText("Pedidos")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cadastros" })).toHaveFocus();
  });

  it("com um grupo ativo antes, o foco no grupo seguinte continua nele ao expandir", () => {
    const twoGroups: NavConfig = [
      {
        id: "operations",
        items: [
          nav[0].items[2],
          {
            id: "deliveries",
            label: "Entregas",
            icon: <PackageIcon />,
            children: [{ id: "late", label: "Atrasadas", href: "/atrasadas" }],
          },
        ],
      },
    ];
    render(<Drawer mode="rail" nav={twoGroups} activeId="products" />, {
      wrapper: RouterLinks,
    });

    act(() => screen.getByRole("button", { name: "Entregas" }).focus());

    expect(screen.getByRole("link", { name: "Produtos" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entregas" })).toHaveFocus();
  });

  it("a janela perder o foco não recolhe o rail", () => {
    render(<Drawer mode="rail" nav={nav} />, { wrapper: RouterLinks });

    const link = screen.getByRole("link", { name: "Faturas" });
    act(() => link.focus());
    const hasFocus = vi.spyOn(document, "hasFocus").mockReturnValue(false);
    fireEvent.blur(link, { relatedTarget: null });
    hasFocus.mockRestore();

    expect(screen.getByText("Pedidos")).toBeInTheDocument();
  });

  it("o botão controla o painel (aria-controls)", () => {
    render(<Drawer mode="rail" nav={nav} />, { wrapper: RouterLinks });

    const toggle = screen.getByRole("button", { name: "Fixar menu" });
    const panel = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    expect(panel).not.toBeNull();
    expect(panel).toContainElement(screen.getByRole("navigation"));
  });

  it("fixada (open), mostra os rótulos sem hover nem foco", () => {
    render(<Drawer mode="rail" open nav={nav} />, { wrapper: RouterLinks });

    expect(screen.getByText("Pedidos")).toBeInTheDocument();
  });
});

describe("Drawer dentro do AppShell", () => {
  it("no celular, a drawer start vira temporária do shell; tocar num link chama setOpen(false)", async () => {
    const user = userEvent.setup();
    const state = shellState();
    render(
      <AppShellContext.Provider value={state}>
        <Drawer nav={nav} label="Menu da loja" />
      </AppShellContext.Provider>,
      { wrapper: RouterLinks },
    );

    expect(screen.getByRole("dialog", { name: "Menu da loja" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Pedidos" }));

    expect(state.setOpen).toHaveBeenCalledWith(false);
  });

  it("a drawer end não segue o `open` da start: no celular segue o `endOpen`", () => {
    const { rerender } = render(
      <AppShellContext.Provider value={shellState({ open: true, endOpen: false })}>
        <Drawer location="end" nav={nav} label="Detalhes" />
      </AppShellContext.Provider>,
      { wrapper: RouterLinks },
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();

    rerender(
      <AppShellContext.Provider value={shellState({ open: false, endOpen: true })}>
        <Drawer location="end" nav={nav} label="Detalhes" />
      </AppShellContext.Provider>,
    );
    expect(screen.getByRole("dialog", { name: "Detalhes" })).toBeInTheDocument();
  });

  it("end temporária controlada no celular: o shell é a fonte única (setEndOpen abre; mudar `open` empurra)", () => {
    const state = shellState({ endOpen: false });
    const end = (open: boolean) => (
      <Drawer location="end" mode="temporary" nav={nav} label="Detalhes" open={open} />
    );
    const { rerender } = render(
      <AppShellContext.Provider value={state}>{end(false)}</AppShellContext.Provider>,
      { wrapper: RouterLinks },
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // O botão da AppBar abre pelo shell, mesmo com `open={false}` do app.
    const opened = shellState({ endOpen: true, setEndOpen: state.setEndOpen });
    rerender(<AppShellContext.Provider value={opened}>{end(false)}</AppShellContext.Provider>);
    expect(screen.getByRole("dialog", { name: "Detalhes" })).toBeInTheDocument();

    // Mudar o `open` do app empurra o valor para o shell.
    rerender(<AppShellContext.Provider value={opened}>{end(true)}</AppShellContext.Provider>);
    expect(state.setEndOpen).toHaveBeenLastCalledWith(true);
    rerender(<AppShellContext.Provider value={opened}>{end(false)}</AppShellContext.Provider>);
    expect(state.setEndOpen).toHaveBeenLastCalledWith(false);
  });

  it("no celular, Escape fecha a end e chama onOpenChange(false) uma vez", async () => {
    const user = userEvent.setup();
    const state = shellState({ endOpen: true });
    const onOpenChange = vi.fn();
    render(
      <AppShellContext.Provider value={state}>
        <Drawer location="end" nav={nav} label="Detalhes" onOpenChange={onOpenChange} />
      </AppShellContext.Provider>,
      { wrapper: RouterLinks },
    );

    await user.keyboard("{Escape}");

    expect(state.setEndOpen).toHaveBeenCalledWith(false);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it.each([
    ["end", "endOpen"],
    ["start", "open"],
  ] as const)("voltar ao desktop com a %s aberta chama onOpenChange(false)", (location, key) => {
    const onOpenChange = vi.fn();
    const ui = (state: AppShellState) => (
      <AppShellContext.Provider value={state}>
        <Drawer location={location} nav={nav} label="Menu" onOpenChange={onOpenChange} />
      </AppShellContext.Provider>
    );
    const { rerender } = render(ui(shellState({ [key]: true })), { wrapper: RouterLinks });
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender(ui(shellState({ isMobile: false, [key]: false })));

    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("no desktop, a drawer end ignora o contexto do shell", () => {
    render(
      <AppShellContext.Provider value={shellState({ isMobile: false, endOpen: true })}>
        <Drawer location="end" nav={nav} label="Detalhes" />
      </AppShellContext.Provider>,
      { wrapper: RouterLinks },
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("complementary")).toBeInTheDocument();
  });

  it.each([
    ["start", "rail", "setOpen"],
    ["start", "permanent", "setOpen"],
    ["end", "permanent", "setEndOpen"],
  ] as const)(
    "no celular, a %s %s com `open` controlado não abre a temporária do shell",
    (location, mode, setter) => {
      const state = shellState({ open: false, endOpen: false });
      render(
        <AppShellContext.Provider value={state}>
          <Drawer location={location} mode={mode} open nav={nav} label="Menu" />
        </AppShellContext.Provider>,
        { wrapper: RouterLinks },
      );

      expect(state[setter]).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    },
  );

  it.each([
    ["end", "endOpen"],
    ["start", "open"],
  ] as const)(
    "no celular, o shell abrir a %s chama onOpenChange(true) uma vez",
    (location, key) => {
      const onOpenChange = vi.fn();
      const ui = (state: AppShellState) => (
        <AppShellContext.Provider value={state}>
          <Drawer location={location} nav={nav} label="Menu" onOpenChange={onOpenChange} />
        </AppShellContext.Provider>
      );
      const { rerender } = render(ui(shellState({ open: false, endOpen: false })), {
        wrapper: RouterLinks,
      });

      rerender(ui(shellState({ [key]: true })));
      rerender(ui(shellState({ [key]: true })));

      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenCalledWith(true);
    },
  );

  it("no celular, fechar a end chama setEndOpen(false)", async () => {
    const user = userEvent.setup();
    const state = shellState({ endOpen: true });
    render(
      <AppShellContext.Provider value={state}>
        <Drawer location="end" nav={nav} label="Detalhes" />
      </AppShellContext.Provider>,
      { wrapper: RouterLinks },
    );

    await user.click(screen.getByRole("link", { name: "Pedidos" }));

    expect(state.setEndOpen).toHaveBeenCalledWith(false);
    expect(state.setOpen).not.toHaveBeenCalled();
  });
});

describe("Drawer customização", () => {
  it("classNames chegam no header, no footer e nos itens da nav", () => {
    render(
      <Drawer
        nav={nav}
        className="custom-root"
        header={<span>Loja Centro</span>}
        footer={<span>Ana Souza</span>}
        classNames={{ header: "custom-header", footer: "custom-footer", item: "custom-item" }}
      />,
      { wrapper: RouterLinks },
    );

    expect(screen.getByRole("complementary")).toHaveClass("custom-root");
    expect(screen.getByText("Loja Centro").parentElement).toHaveClass("custom-header");
    expect(screen.getByText("Ana Souza").parentElement).toHaveClass("custom-footer");
    expect(screen.getByRole("link", { name: "Faturas" })).toHaveClass("custom-item");
  });

  it("o item da nav aceita função do estado, na instância e no padrão Drawer", () => {
    render(
      <KitDefaults
        value={{
          Drawer: { classNames: { item: ({ active }) => (active ? "padrao-ativo" : undefined) } },
        }}
      >
        <Drawer
          nav={nav}
          activeId="orders"
          classNames={{ item: ({ active }) => (active ? "item-ativo" : "item-comum") }}
        />
      </KitDefaults>,
      { wrapper: RouterLinks },
    );

    expect(screen.getByRole("link", { name: "Pedidos" })).toHaveClass("item-ativo", "padrao-ativo");
    expect(screen.getByRole("link", { name: "Faturas" })).toHaveClass("item-comum");
    expect(screen.getByRole("link", { name: "Faturas" })).not.toHaveClass("padrao-ativo");
  });

  it("o padrão Drawer.mode do KitDefaults faz a Drawer sem mode virar rail", () => {
    render(
      <KitDefaults value={{ Drawer: { mode: "rail" } }}>
        <Drawer nav={nav} />
      </KitDefaults>,
      { wrapper: RouterLinks },
    );

    expect(screen.getByRole("button", { name: "Fixar menu" })).toBeInTheDocument();
  });
});

describe("Drawer header e footer como função", () => {
  const header = vi.fn(({ collapsed }: { collapsed: boolean }) => (
    <span>{collapsed ? "marca" : "Loja Centro"}</span>
  ));
  const footer = vi.fn(({ collapsed }: { collapsed: boolean }) => (
    <span>{collapsed ? "avatar" : "Ana Souza"}</span>
  ));

  it("rail recolhido recebe collapsed true; expandido pelo foco, false", async () => {
    const user = userEvent.setup();
    render(<Drawer mode="rail" nav={nav} header={header} footer={footer} />, {
      wrapper: RouterLinks,
    });

    expect(screen.getByText("marca")).toBeInTheDocument();
    expect(screen.getByText("avatar")).toBeInTheDocument();
    await user.tab();

    expect(screen.getByText("Loja Centro")).toBeInTheDocument();
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
  });

  it("a temporária recebe collapsed false", () => {
    render(<Drawer mode="temporary" open nav={nav} header={header} footer={footer} />, {
      wrapper: RouterLinks,
    });

    expect(screen.getByText("Loja Centro")).toBeInTheDocument();
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
  });
});

describe("Drawer rail com expandOnHover", () => {
  it("expandOnHover false não expande no pointerenter, mas o foco expande", async () => {
    const user = userEvent.setup();
    render(<Drawer mode="rail" nav={nav} expandOnHover={false} />, { wrapper: RouterLinks });

    const drawer = screen.getByRole("complementary");
    fireEvent.pointerEnter(drawer);
    expect(screen.queryByText("Pedidos")).not.toBeInTheDocument();

    await user.tab();
    expect(screen.getByText("Pedidos")).toBeInTheDocument();
  });

  it("expandOnHover false ainda deixa fixar pelo botão", async () => {
    const user = userEvent.setup();
    render(<Drawer mode="rail" nav={nav} expandOnHover={false} />, { wrapper: RouterLinks });

    await user.click(screen.getByRole("button", { name: "Fixar menu" }));

    const unpin = screen.getByRole("button", { name: "Soltar menu" });
    expect(unpin).not.toHaveAttribute("aria-pressed");
    expect(unpin).toHaveAttribute("data-pinned");
  });
});

/**
 * Troca o `ResizeObserver` (o do setup não avisa nada) por um que o teste
 * dispara: cada chamada avisa todos os elementos observados com a largura dada.
 */
function stubResizeObserver() {
  const observers: Array<{ callback: ResizeObserverCallback; targets: Element[] }> = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      private entry: { callback: ResizeObserverCallback; targets: Element[] };
      constructor(callback: ResizeObserverCallback) {
        this.entry = { callback, targets: [] };
        observers.push(this.entry);
      }
      observe(target: Element) {
        this.entry.targets.push(target);
      }
      unobserve() {}
      disconnect() {
        this.entry.targets = [];
      }
    },
  );
  return (width: number) => {
    for (const { callback, targets } of observers) {
      const entries = targets.map(
        (target) => ({ target, contentRect: new DOMRect(0, 0, width, 40) }) as ResizeObserverEntry,
      );
      act(() => callback(entries, {} as ResizeObserver));
    }
  };
}

describe("Drawer com mode responsivo", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("resolve pelo breakpoint ativo: xl vira permanente, abaixo vira rail", () => {
    stubMatchMedia((query) => query === breakpointQuery("xl"));
    const { unmount } = render(<Drawer mode={{ base: "rail", xl: "permanent" }} nav={nav} />, {
      wrapper: RouterLinks,
    });
    expect(screen.getByRole("complementary")).toHaveAttribute("data-mode", "permanent");
    unmount();

    stubMatchMedia(false);
    render(<Drawer mode={{ base: "rail", xl: "permanent" }} nav={nav} />, {
      wrapper: RouterLinks,
    });
    expect(screen.getByRole("complementary")).toHaveAttribute("data-mode", "rail");
  });

  it("registra no shell o modo resolvido", () => {
    stubMatchMedia(true);
    const state = shellState({ isMobile: false });
    render(
      <AppShellContext.Provider value={state}>
        <Drawer mode={{ base: "rail", xl: "permanent" }} nav={nav} />
      </AppShellContext.Provider>,
      { wrapper: RouterLinks },
    );

    expect(state.setStartMode).toHaveBeenCalledWith("permanent");
  });

  it("dentro de um escopo de contêiner, segue a largura dele e não a da tela", () => {
    stubMatchMedia(true);
    const resize = stubResizeObserver();
    const panel = document.createElement("section");
    document.body.append(panel);
    render(
      <ResponsiveScopeProvider scope="container" container={panel}>
        <Drawer mode={{ base: "rail", lg: "permanent" }} nav={nav} />
      </ResponsiveScopeProvider>,
      { wrapper: RouterLinks },
    );
    resize(600);
    expect(screen.getByRole("complementary")).toHaveAttribute("data-mode", "rail");

    resize(1100);
    expect(screen.getByRole("complementary")).toHaveAttribute("data-mode", "permanent");
    panel.remove();
  });

  it("{ mobile } da instância compõe com o mode do KitDefaults acima do celular", () => {
    stubMatchMedia(true);
    render(
      <KitDefaults value={{ Drawer: { mode: { lg: "rail" } } }}>
        <Drawer mode={{ mobile: "temporary" }} nav={nav} />
      </KitDefaults>,
      { wrapper: RouterLinks },
    );
    expect(screen.getByRole("complementary")).toHaveAttribute("data-mode", "rail");
  });

  it("no servidor, a Drawer responsiva sai no modo base", () => {
    // A temporária fechada não desenha nada no servidor: nada de painel fixo.
    const temporary = renderToString(
      <RouterLinks>
        <Drawer mode={{ base: "temporary", lg: "permanent" }} nav={nav} />
      </RouterLinks>,
    );
    expect(temporary).not.toContain('data-mode="permanent"');

    const rail = renderToString(
      <RouterLinks>
        <Drawer mode={{ base: "rail", lg: "permanent" }} nav={nav} />
      </RouterLinks>,
    );
    expect(rail).toContain('data-mode="rail"');
  });
});

describe("Drawer start no AppShell real: open, defaultOpen e onOpenChange", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("no desktop, o rail com defaultOpen começa fixado", () => {
    stubMatchMedia(true);
    render(<AppShell start={<Drawer mode="rail" defaultOpen nav={nav} />} />, {
      wrapper: RouterLinks,
    });

    expect(screen.getByRole("complementary")).toHaveAttribute("data-pinned");
  });

  it("no desktop, o `open` controlado do rail fixa e solta a expansão", () => {
    stubMatchMedia(true);
    const ui = (open: boolean) => <AppShell start={<Drawer mode="rail" open={open} nav={nav} />} />;
    const { rerender } = render(ui(true), { wrapper: RouterLinks });
    expect(screen.getByRole("complementary")).toHaveAttribute("data-pinned");

    rerender(ui(false));
    expect(screen.getByRole("complementary")).not.toHaveAttribute("data-pinned");

    rerender(ui(true));
    expect(screen.getByRole("complementary")).toHaveAttribute("data-pinned");
  });

  it("no desktop, fixar o rail pelo botão da AppBar chama onOpenChange(true) uma vez", async () => {
    stubMatchMedia(true);
    const onOpenChange = vi.fn();
    render(
      <AppShell
        appBar={<AppBar title="Pedidos" menuButton="always" />}
        start={<Drawer mode="rail" nav={nav} onOpenChange={onOpenChange} />}
      />,
      { wrapper: RouterLinks },
    );

    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));

    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("no celular, abrir pelo menu e fechar com Esc avisa true e false, sem repetir", async () => {
    stubMatchMedia(false);
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <AppShell
        appBar={<AppBar title="Pedidos" />}
        start={<Drawer nav={nav} label="Menu da loja" onOpenChange={onOpenChange} />}
      />,
      { wrapper: RouterLinks },
    );

    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    await screen.findByRole("dialog", { name: "Menu da loja" });
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("no celular, setEndOpen(true) de um botão do app chama onOpenChange(true) da end", async () => {
    stubMatchMedia(false);
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    function DetailsButton() {
      const shell = useAppShell();
      return (
        <button type="button" onClick={() => shell?.setEndOpen(true)}>
          Detalhes
        </button>
      );
    }
    render(
      <AppShell
        appBar={<AppBar title="Pedidos" endButton={<DetailsButton />} />}
        end={
          <Drawer location="end" label="Detalhes do pedido" onOpenChange={onOpenChange}>
            <p>PED-1042</p>
          </Drawer>
        }
      />,
      { wrapper: RouterLinks },
    );

    await user.click(screen.getByRole("button", { name: "Detalhes" }));
    await screen.findByRole("dialog", { name: "Detalhes do pedido" });

    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });
});
