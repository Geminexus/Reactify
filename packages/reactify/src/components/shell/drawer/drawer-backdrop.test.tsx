import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Drawer } from "./drawer";
import { AppShellContext, type AppShellState } from "../app-shell/app-shell-context";
import { KitDefaults } from "../../../lib/kit-defaults";

function shellState(overrides: Partial<AppShellState> = {}): AppShellState {
  return {
    isMobile: false,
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
    hasEnd: true,
    endOpen: false,
    setEndOpen: vi.fn(),
    nav: undefined,
    activeId: undefined,
    mainRef: { current: null },
    scroll: "main",
    ...overrides,
  };
}

const overlay = () => document.querySelector<HTMLElement>('[data-slot="sheet-overlay"]');

describe("Drawer temporária: backdrop", () => {
  it("sem backdrop, o fundo cobre a tela toda, como antes", () => {
    render(
      <Drawer mode="temporary" defaultOpen label="Detalhes do pedido">
        Pedido 1042
      </Drawer>,
    );

    const panel = screen.getByRole("dialog", { name: "Detalhes do pedido" });
    expect(panel).toHaveAttribute("data-backdrop", "screen");
    expect(overlay()).not.toHaveClass("hidden");
  });

  it('backdrop="none" tira o fundo', () => {
    render(
      <Drawer mode="temporary" defaultOpen backdrop="none" label="Detalhes do pedido">
        Pedido 1042
      </Drawer>,
    );

    expect(screen.getByRole("dialog")).toHaveAttribute("data-backdrop", "none");
    expect(overlay()).toHaveClass("hidden");
  });

  it("o padrão Drawer.backdrop do KitDefaults vale sem a prop", () => {
    render(
      <KitDefaults value={{ Drawer: { backdrop: "none" } }}>
        <Drawer mode="temporary" defaultOpen label="Detalhes do pedido">
          Pedido 1042
        </Drawer>
      </KitDefaults>,
    );

    expect(screen.getByRole("dialog")).toHaveAttribute("data-backdrop", "none");
  });
});

describe('Drawer dentro do AppShell: backdrop="content"', () => {
  it("a end temporária registra o fundo dela no shell", () => {
    const setEndBackdrop = vi.fn();
    render(
      <AppShellContext.Provider value={shellState({ endOpen: true, setEndBackdrop })}>
        <Drawer location="end" mode="temporary" backdrop="content" label="Detalhes">
          Pedido 1042
        </Drawer>
      </AppShellContext.Provider>,
    );

    expect(setEndBackdrop).toHaveBeenCalledWith("content");
  });

  it("com a end aberta e o fundo só no conteúdo, a start permanente fica acima dele", () => {
    render(
      <AppShellContext.Provider value={shellState({ endOpen: true, endBackdrop: "content" })}>
        <Drawer label="Menu da loja">Pedidos</Drawer>
      </AppShellContext.Provider>,
    );

    expect(screen.getByRole("complementary", { name: "Menu da loja" })).toHaveAttribute(
      "data-above-backdrop",
    );
  });

  it.each([
    ["a end fechada", { endOpen: false, endBackdrop: "content" }],
    ["o fundo na tela toda", { endOpen: true, endBackdrop: "screen" }],
  ] as const)("com %s, a start fica no lugar de sempre", (_, state) => {
    render(
      <AppShellContext.Provider value={shellState(state)}>
        <Drawer label="Menu da loja">Pedidos</Drawer>
      </AppShellContext.Provider>,
    );

    expect(screen.getByRole("complementary", { name: "Menu da loja" })).not.toHaveAttribute(
      "data-above-backdrop",
    );
  });
});
