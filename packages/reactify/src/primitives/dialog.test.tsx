import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DialogFooter } from "./dialog";

describe("DialogFooter", () => {
  it("no rodapé, o Tab segue a ordem visual", () => {
    const { container } = render(
      <DialogFooter>
        <button type="button">Cancelar</button>
        <button type="button">Salvar</button>
      </DialogFooter>,
    );
    const footer = container.querySelector('[data-slot="dialog-footer"]') as HTMLElement;
    // A ação primária é a última no DOM, como na linha do desktop, e a coluna
    // do celular não inverte a ordem: o foco desce na mesma sequência da tela.
    const names = screen.getAllByRole("button").map((button) => button.textContent);
    expect(names).toEqual(["Cancelar", "Salvar"]);
    expect(footer.className).not.toContain("flex-col-reverse");
  });
});
