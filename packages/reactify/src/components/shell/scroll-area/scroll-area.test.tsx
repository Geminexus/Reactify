import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { ScrollArea } from "./scroll-area";

// O jsdom não tem layout: o estouro se simula pelas medidas do elemento.
function overflowBlock(overflows: boolean) {
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(overflows ? 600 : 100);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
}

describe("ScrollArea", () => {
  it("quando rola, a caixa vira uma região com nome e parada de Tab", () => {
    overflowBlock(true);
    render(
      <ScrollArea label="Histórico do pedido" className="h-24">
        <p>Pedido criado.</p>
      </ScrollArea>,
    );
    const region = screen.getByRole("region", { name: "Histórico do pedido" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveAttribute("data-slot", "scroll-area-viewport");
    vi.restoreAllMocks();
  });

  it("sem estouro, não há região nem nome sobrando", () => {
    overflowBlock(false);
    render(
      <ScrollArea label="Histórico do pedido">
        <p>Pedido criado.</p>
      </ScrollArea>,
    );
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("sem `label`, a região leva o nome do idioma", () => {
    overflowBlock(true);
    render(
      <ScrollArea>
        <p>Pedido criado.</p>
      </ScrollArea>,
    );
    expect(screen.getByRole("region", { name: "Área com rolagem" })).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("`maxHeight` vai à caixa que rola, com token ou valor CSS; valor inválido lança erro", () => {
    const { container, rerender } = render(
      <ScrollArea maxHeight="48">
        <p>Pedido criado.</p>
      </ScrollArea>,
    );
    const viewport = container.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]');
    expect(viewport?.style.maxHeight).toBe("calc(var(--spacing) * 48)");
    rerender(
      <ScrollArea maxHeight="20rem">
        <p>Pedido criado.</p>
      </ScrollArea>,
    );
    expect(viewport?.style.maxHeight).toBe("20rem");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <ScrollArea maxHeight="grande">
          <p>Pedido criado.</p>
        </ScrollArea>,
      ),
    ).toThrow(/ScrollArea: maxHeight/);
    error.mockRestore();
  });

  it("a direção vai à raiz e trava o eixo que não rola", () => {
    const { container, rerender } = render(
      <ScrollArea direction="horizontal">
        <p>Tabela de frete.</p>
      </ScrollArea>,
    );
    const root = container.querySelector('[data-slot="scroll-area"]');
    const viewport = container.querySelector('[data-slot="scroll-area-viewport"]');
    expect(root).toHaveAttribute("data-direction", "horizontal");
    expect(viewport).toHaveClass("overflow-y-hidden!");
    rerender(
      <ScrollArea direction="both">
        <p>Tabela de frete.</p>
      </ScrollArea>,
    );
    expect(root).toHaveAttribute("data-direction", "both");
    expect(viewport).not.toHaveClass("overflow-y-hidden!");
  });
});
