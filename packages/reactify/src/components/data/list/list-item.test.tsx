import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ListItem } from "./list-item";

const longDescription =
  "Concilia os contratos de manutenção predial de março com as notas fiscais recebidas, aponta divergências de valor e abre um chamado para cada fornecedor com pendência.";

describe("ListItem", () => {
  it("mostra título, descrição longa inteira, meta e ações clicáveis", async () => {
    const onOpen = vi.fn();
    render(
      <ListItem
        title="Conciliação de contratos"
        description={longDescription}
        meta="há 2 dias"
        actions={
          <button type="button" onClick={onOpen}>
            Abrir
          </button>
        }
      />,
    );

    expect(screen.getByText("Conciliação de contratos")).toBeInTheDocument();
    expect(screen.getByText(longDescription)).toBeInTheDocument();
    expect(screen.getByText("há 2 dias")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});
