import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Popover } from "./popover";

describe("Popover com className e classNames", () => {
  it("a classe da instância chega no popup e na parte, e a dos padrões soma", async () => {
    render(
      <KitDefaults value={{ Popover: { classNames: { title: "custom-title-defaults" } } }}>
        <Popover
          open
          trigger={<button type="button">Filtrar pedidos</button>}
          title="Filtros"
          description="Refine a lista de pedidos."
          className="custom-popup"
          classNames={{ title: "custom-title", description: "custom-description" }}
        >
          <p>Conteúdo</p>
        </Popover>
      </KitDefaults>,
    );
    const popup = await screen.findByRole("dialog", { name: "Filtros" });
    expect(popup).toHaveClass("custom-popup");
    expect(within(popup).getByText("Filtros")).toHaveClass("custom-title", "custom-title-defaults");
    expect(within(popup).getByText("Refine a lista de pedidos.")).toHaveClass("custom-description");
  });
});
