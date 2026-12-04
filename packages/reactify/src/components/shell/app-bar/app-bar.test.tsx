import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppBar } from "./app-bar";
import { AppShell } from "../app-shell/app-shell";
import { AppShellContext, type AppShellState } from "../app-shell/app-shell-context";
import { KitDefaults } from "../../../lib/kit-defaults";
import { stubMatchMedia } from "../../../test/match-media";

function shellState(overrides: Partial<AppShellState> = {}): AppShellState {
  return {
    isMobile: true,
    open: false,
    setOpen: vi.fn(),
    hasStart: true,
    variant: "flat",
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
    expect(screen.getByText("Pedidos")).toHaveClass("custom-title");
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
