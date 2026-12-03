import { render, screen } from "@testing-library/react";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Stack } from "./stack";

describe("Stack", () => {
  it("repassa as props nativas para a raiz", () => {
    render(
      <Stack data-testid="pilha" aria-label="Totais da fatura">
        <span>Subtotal</span>
      </Stack>,
    );

    const root = screen.getByTestId("pilha");
    expect(root).toHaveAttribute("aria-label", "Totais da fatura");
    expect(root).toContainElement(screen.getByText("Subtotal"));
  });

  it("soma o className do KitDefaults ao da instância", () => {
    render(
      <KitDefaults value={{ Stack: { className: "custom-a" } }}>
        <Stack data-testid="pilha" className="custom-b">
          <span>Subtotal</span>
        </Stack>
      </KitDefaults>,
    );

    expect(screen.getByTestId("pilha")).toHaveClass("custom-a", "custom-b");
  });
});
