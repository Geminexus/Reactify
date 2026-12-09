import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

// Este arquivo importa o `button-parts` antes de qualquer outro módulo do kit:
// o `button.tsx` lê tabelas de tamanho ao carregar, e o `button-parts` puxa o
// Tooltip (e, por ele, o `kit-defaults`, que carrega o `Button`). Vindo de
// fora, o ciclo já quebrou com `buttonHeights` indefinido.
describe("button-parts carregado sozinho", () => {
  it("carrega sem ciclo e renderiza o ReasonTooltip", async () => {
    const { ReasonTooltip } = await import("./button-parts");
    const { Button } = await import("./button");
    const { KitProvider } = await import("../../../lib/kit-provider");
    render(
      <KitProvider toaster={false}>
        <ReasonTooltip reason="Sem estoque">
          <button type="button">Reservar</button>
        </ReasonTooltip>
        <Button>Salvar</Button>
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Reservar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
    // Import a frio do kit inteiro; o teto protege da carga da máquina.
  }, 30_000);
});
