import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppBar } from "./app-bar";
import { Drawer, type DrawerProps } from "../drawer/drawer";
import { AppShell } from "../app-shell/app-shell";
import { AppShellContext, useAppShell, type AppShellState } from "../app-shell/app-shell-context";
import type { NavConfig } from "../nav/nav";
import { breakpointQuery } from "../../../lib/breakpoints";
import { KitDefaults } from "../../../lib/kit-defaults";
import { stubMatchMedia } from "../../../test/match-media";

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

function inShell(state: AppShellState, children: React.ReactNode) {
  return <AppShellContext.Provider value={state}>{children}</AppShellContext.Provider>;
}

describe("AppBar", () => {
  afterEach(() => vi.unstubAllGlobals());

  describe("variant", () => {
    it("fora da casca é docked", () => {
      render(<AppBar data-testid="bar" />);
      expect(screen.getByTestId("bar")).toHaveAttribute("data-variant", "docked");
    });

    it("na casca flat é docked", () => {
      render(inShell(shellState({ variant: "flat" }), <AppBar data-testid="bar" />));
      expect(screen.getByTestId("bar")).toHaveAttribute("data-variant", "docked");
    });

    it("na casca inset é inset", () => {
      render(inShell(shellState({ variant: "inset" }), <AppBar data-testid="bar" />));
      expect(screen.getByTestId("bar")).toHaveAttribute("data-variant", "inset");
    });

    it("floating na instância vale dentro da casca inset", () => {
      render(
        inShell(shellState({ variant: "inset" }), <AppBar data-testid="bar" variant="floating" />),
      );
      expect(screen.getByTestId("bar")).toHaveAttribute("data-variant", "floating");
    });

    it("o padrão do KitDefaults vence a casca", () => {
      render(
        <KitDefaults value={{ AppBar: { variant: "floating" } }}>
          {inShell(shellState({ variant: "inset" }), <AppBar data-testid="bar" />)}
        </KitDefaults>,
      );
      expect(screen.getByTestId("bar")).toHaveAttribute("data-variant", "floating");
    });

    it("no celular a casca inset vira flat e a barra fica docked", () => {
      stubMatchMedia(false);
      render(<AppShell variant="inset" appBar={<AppBar data-testid="bar" />} />);
      expect(screen.getByTestId("bar")).toHaveAttribute("data-variant", "docked");
    });

    it("no desktop a casca inset dá a barra inset", () => {
      stubMatchMedia(true);
      render(<AppShell variant="inset" appBar={<AppBar data-testid="bar" />} />);
      expect(screen.getByTestId("bar")).toHaveAttribute("data-variant", "inset");
    });
  });

  it("é um banner com marca, título e ações", () => {
    render(<AppBar brand="Loja Centro" title="Pedidos" actions={<button>Novo pedido</button>} />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByText("Loja Centro")).toBeInTheDocument();
    expect(screen.getByText("Pedidos")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Novo pedido" })).toBeInTheDocument();
  });

  it("o título não é heading: o h1 da tela é o da Page", () => {
    render(<AppBar brand="Loja Centro" title="Pedidos" />);
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("plain fica sem superfície: nem fundo nem fio", () => {
    render(<AppBar variant="plain" brand="Loja Centro" data-testid="bar" />);
    const bar = screen.getByTestId("bar");
    expect(bar).toHaveAttribute("data-variant", "plain");
    expect(bar).toHaveClass("text-foreground");
    expect(bar).not.toHaveClass("bg-card");
    expect(bar).not.toHaveClass("border-b");
  });

  it("no celular com o menu, a marca fica sem título e sai com ele", () => {
    const brand = () => screen.getByText("Loja Centro");
    const { rerender } = render(inShell(shellState(), <AppBar brand="Loja Centro" />));
    expect(brand()).toHaveClass("flex");
    expect(brand()).not.toHaveClass("hidden");

    rerender(inShell(shellState(), <AppBar brand="Loja Centro" title="Pedidos" />));
    expect(brand()).toHaveClass("hidden", "sm:flex");
  });

  it("no celular com o menu, a marca que não cabe ao lado das ações sai", () => {
    // A barra tem 200px úteis; o menu, a marca e as ações medem 100px cada.
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.dataset.slot === "app-bar" ? 200 : 0;
    });
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100);
    render(
      inShell(
        shellState(),
        <AppBar brand="Loja Centro" actions={<button type="button">Conta</button>} />,
      ),
    );
    expect(screen.getByText("Loja Centro")).toHaveClass("hidden", "sm:flex");
    vi.restoreAllMocks();
  });

  it("ações que chegam depois refazem a medida da marca", async () => {
    // A barra tem 200px úteis; cada caixa mede 100px: menu e marca cabem, as
    // ações a mais não.
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.dataset.slot === "app-bar" ? 200 : 0;
    });
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100);
    const { rerender } = render(inShell(shellState(), <AppBar brand="Loja Centro" />));
    expect(screen.getByText("Loja Centro")).not.toHaveClass("hidden");

    rerender(
      inShell(
        shellState(),
        <AppBar brand="Loja Centro" actions={<button type="button">Conta</button>} />,
      ),
    );
    await waitFor(() => expect(screen.getByText("Loja Centro")).toHaveClass("hidden"));
    vi.restoreAllMocks();
  });

  it("fora do shell não tem botão de menu", () => {
    render(<AppBar title="Pedidos" />);
    expect(screen.queryByRole("button", { name: "Abrir menu" })).not.toBeInTheDocument();
  });

  it("no celular, com drawer start, o botão abre o menu", async () => {
    const state = shellState();
    render(inShell(state, <AppBar title="Pedidos" />));
    const button = screen.getByRole("button", { name: "Abrir menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    expect(state.setOpen).toHaveBeenCalledWith(true);
  });

  it("sem drawer start ou fora do celular, sem botão de menu", () => {
    const { rerender } = render(inShell(shellState({ hasStart: false }), <AppBar title="P" />));
    expect(screen.queryByRole("button", { name: "Abrir menu" })).not.toBeInTheDocument();
    rerender(inShell(shellState({ isMobile: false }), <AppBar title="P" />));
    expect(screen.queryByRole("button", { name: "Abrir menu" })).not.toBeInTheDocument();
  });

  it("slots.menuButton em função recebe open e setOpen e desenha o que devolve", async () => {
    const state = shellState({ open: true });
    render(
      inShell(
        state,
        <AppBar
          slots={{
            menuButton: ({ open, setOpen }) => (
              <button onClick={() => setOpen(false)}>{open ? "Fechar" : "Abrir"} nav</button>
            ),
          }}
        />,
      ),
    );
    await userEvent.click(screen.getByRole("button", { name: "Fechar nav" }));
    expect(state.setOpen).toHaveBeenCalledWith(false);
  });

  it("classNames chega nas partes e repassa props nativas", () => {
    render(
      inShell(
        shellState(),
        <AppBar
          data-testid="bar"
          className="custom-root"
          classNames={{ title: "custom-title", menuButton: "custom-menu" }}
          title="Pedidos"
        />,
      ),
    );
    expect(screen.getByTestId("bar")).toHaveClass("custom-root");
    expect(screen.getByText("Pedidos").closest("[data-slot=app-bar-title]")).toHaveClass(
      "custom-title",
    );
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveClass("custom-menu");
  });

  it("aceita classes padrão pelo KitDefaults", () => {
    render(
      <KitDefaults value={{ AppBar: { className: "custom-default" } }}>
        <AppBar data-testid="bar" />
      </KitDefaults>,
    );
    expect(screen.getByTestId("bar")).toHaveClass("custom-default");
  });
});

const salesNav: NavConfig = [
  {
    id: "sales",
    label: "Vendas",
    items: [{ id: "orders", label: "Pedidos", icon: <span />, href: "/pedidos" }],
  },
];

describe("AppBar: conteúdo, título e menu", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("children aparece entre o título e as ações", () => {
    render(
      <AppBar title="Pedidos" actions={<button>Novo pedido</button>}>
        <input aria-label="Buscar pedidos" />
      </AppBar>,
    );
    const title = screen.getByText("Pedidos");
    const search = screen.getByRole("textbox", { name: "Buscar pedidos" });
    const action = screen.getByRole("button", { name: "Novo pedido" });
    expect(title.compareDocumentPosition(search) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(search.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("o título é um div: aceita um bloco dentro sem aviso de aninhamento", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<AppBar title={<div>Pedidos</div>} />);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("menuButton=always no desktop mostra o botão e ele esconde a drawer permanente", async () => {
    stubMatchMedia(true);
    render(
      <AppShell
        appBar={<AppBar title="Pedidos" menuButton="always" />}
        start={<Drawer nav={salesNav} />}
      />,
    );
    const button = screen.getByRole("button", { name: "Abrir menu" });
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("complementary")).toBeInTheDocument();
    await userEvent.click(button);
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(screen.getByRole("complementary")).toBeInTheDocument();
  });

  it("no desktop, sem menuButton=always, não há botão", () => {
    stubMatchMedia(true);
    render(<AppShell appBar={<AppBar title="Pedidos" />} start={<Drawer nav={salesNav} />} />);
    expect(screen.queryByRole("button", { name: "Abrir menu" })).not.toBeInTheDocument();
  });

  it("com rail, o botão alterna o data-expanded da drawer", async () => {
    stubMatchMedia(true);
    render(
      <AppShell
        appBar={<AppBar title="Pedidos" menuButton="always" />}
        start={<Drawer mode="rail" nav={salesNav} />}
      />,
    );
    const drawer = screen.getByRole("complementary");
    expect(drawer).not.toHaveAttribute("data-expanded");
    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(screen.getByRole("complementary")).toHaveAttribute("data-expanded");
    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(screen.getByRole("complementary")).not.toHaveAttribute("data-expanded");
  });
});

describe("AppBar: aria-expanded e o estado único do rail", () => {
  afterEach(() => vi.unstubAllGlobals());

  const railNav: NavConfig = [
    {
      id: "sales",
      label: "Vendas",
      items: [{ id: "orders", label: "Pedidos", icon: <span />, href: "/pedidos" }],
    },
  ];

  function railShell() {
    stubMatchMedia(true);
    render(
      <AppShell
        appBar={<AppBar title="Pedidos" menuButton="always" />}
        start={<Drawer mode="rail" nav={railNav} />}
      />,
    );
  }

  it("com rail, aria-expanded segue a expansão fixa, antes e depois do clique", async () => {
    railShell();
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(screen.getByRole("complementary")).toHaveAttribute("data-expanded");
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("fixar pelo toggle do rail e depois clicar no menu recolhe o rail", async () => {
    railShell();
    await userEvent.click(screen.getByRole("button", { name: "Fixar menu" }));
    expect(screen.getByRole("complementary")).toHaveAttribute("data-pinned");
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(screen.getByRole("complementary")).not.toHaveAttribute("data-pinned");
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});

describe("AppBar: menuButton always e o modo da drawer start", () => {
  afterEach(() => vi.unstubAllGlobals());

  const xl = breakpointQuery("xl");

  function responsiveShell(mode: DrawerProps["mode"]) {
    return (
      <AppShell
        appBar={<AppBar title="Pedidos" menuButton="always" />}
        start={<Drawer mode={mode} nav={salesNav} label="Navegação da loja" />}
      />
    );
  }

  it("rail fixado pelo próprio botão e a tela crescendo para xl: a permanente segue à vista", async () => {
    const change = stubMatchMedia((query) => query !== xl);
    render(responsiveShell({ base: "rail", xl: "permanent" }));
    await userEvent.click(screen.getByRole("button", { name: "Fixar menu" }));
    expect(screen.getByRole("complementary")).toHaveAttribute("data-pinned");

    act(() => change(true));

    expect(screen.getByRole("complementary")).toHaveAttribute("data-mode", "permanent");
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("permanente escondida pelo menu e a tela encolhendo: o rail volta recolhido", async () => {
    const change = stubMatchMedia(true);
    render(responsiveShell({ base: "rail", xl: "permanent" }));
    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();

    act(() => change((query) => query !== xl));

    const rail = screen.getByRole("complementary");
    expect(rail).toHaveAttribute("data-mode", "rail");
    expect(rail).not.toHaveAttribute("data-pinned");
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("o modo registrado no shell acompanha a troca de breakpoint", () => {
    function ModeProbe() {
      return <output>{useAppShell()?.startMode ?? "nenhum"}</output>;
    }
    const change = stubMatchMedia(true);
    render(
      <AppShell
        appBar={<AppBar title="Pedidos" menuButton="always" />}
        start={<Drawer mode={{ base: "rail", xl: "permanent" }} nav={salesNav} />}
      >
        <ModeProbe />
      </AppShell>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("permanent");

    act(() => change((query) => query !== xl));

    expect(screen.getByRole("status")).toHaveTextContent("rail");
  });

  it.each([
    ["temporary", "temporary" as const],
    ["temporary entre md e xl", { base: "temporary", xl: "permanent" } as const],
  ])("start %s no desktop: o botão abre a drawer temporária", async (_, mode) => {
    stubMatchMedia((query) => query !== xl);
    render(responsiveShell(mode));
    const button = screen.getByRole("button", { name: "Abrir menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(button);

    expect(await screen.findByRole("dialog", { name: "Navegação da loja" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir menu", hidden: true })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("fora do AppShell, menuButton=always avisa uma vez no console como corrigir", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<AppBar title="Pedidos" menuButton="always" />);
    rerender(<AppBar title="Faturas" menuButton="always" />);
    render(<AppBar title="Clientes" menuButton="always" />);

    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0][0]).toMatch(/AppShell/);
    error.mockRestore();
  });

  it("num AppShell sem drawer start, menuButton=always avisa uma vez no console", () => {
    stubMatchMedia(true);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<AppShell appBar={<AppBar title="Pedidos" menuButton="always" />} />);
    render(<AppShell appBar={<AppBar title="Faturas" menuButton="always" />} />);

    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0][0]).toMatch(/start/);
    error.mockRestore();
  });
});
