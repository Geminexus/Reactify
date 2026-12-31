import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../button/button";
import { ButtonGroup } from "./button-group";

afterEach(() => vi.restoreAllMocks());

describe("ButtonGroup", () => {
  it("é um grupo com o nome dado", () => {
    render(
      <ButtonGroup label="Zoom">
        <Button>Diminuir</Button>
        <Button>Aumentar</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Zoom" });
    expect(group).toHaveAttribute("data-orientation", "horizontal");
  });

  it("o estilo, o papel e o tamanho do grupo valem nos botões, e o botão que escreve o próprio vence", () => {
    render(
      <ButtonGroup label="Histórico" variant="tonal" color="primary">
        <Button>Desfazer</Button>
        <Button variant="flat">Refazer</Button>
      </ButtonGroup>,
    );
    const undo = screen.getByRole("button", { name: "Desfazer" });
    const redo = screen.getByRole("button", { name: "Refazer" });
    expect(undo).toHaveAttribute("data-variant", "tonal");
    expect(undo).toHaveAttribute("data-color", "primary");
    expect(redo).toHaveAttribute("data-variant", "flat");
    expect(redo).toHaveAttribute("data-color", "primary");
  });

  it("`disabled` bloqueia todos os botões, inclusive o que seria link", () => {
    render(
      <ButtonGroup label="Paginação" disabled>
        <Button>Anterior</Button>
        <Button href="/pedidos?pagina=2">Próxima</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
    // Desabilitado, o botão com `href` não vira link.
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Próxima" })).toHaveAttribute("data-disabled");
  });

  it("sem nome, avisa em dev como corrigir", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ButtonGroup>
        <Button>Diminuir</Button>
      </ButtonGroup>,
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining('label="Zoom"'));
  });
});
