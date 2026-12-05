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

  it("justify aceita center, around e evenly", () => {
    render(<Stack justify="center" data-testid="pilha" />);
    expect(screen.getByTestId("pilha")).toHaveClass("justify-center");
  });

  it("align e justify por breakpoint geram a classe de cada breakpoint", () => {
    render(
      <Stack
        align={{ base: "start", md: "baseline" }}
        justify={{ base: "start", lg: "evenly" }}
        data-testid="pilha"
      />,
    );
    expect(screen.getByTestId("pilha")).toHaveClass(
      "items-start",
      "md:items-baseline",
      "justify-start",
      "lg:justify-evenly",
    );
  });

  it("gap com x e y põe as duas variáveis no style", () => {
    render(<Stack gap={{ x: "lg", y: "none" }} data-testid="pilha" />);
    const s = screen.getByTestId("pilha").style;
    expect(s.getPropertyValue("--sgx-base")).toBe("calc(var(--spacing) * 6)");
    expect(s.getPropertyValue("--sgy-base")).toBe("calc(var(--spacing) * 0)");
  });

  it("gap sem valor usa md e só liga o breakpoint base", () => {
    render(<Stack data-testid="pilha" />);
    const root = screen.getByTestId("pilha");
    expect(root.style.getPropertyValue("--sgx-base")).toBe("calc(var(--spacing) * 4)");
    expect(root.className).not.toContain("md:gap-x");
  });

  it("render troca a tag e mantém as classes da Stack", () => {
    render(
      <Stack render={<ul />} data-testid="lista">
        <li>Separar pedido</li>
      </Stack>,
    );
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("UL");
    expect(list).toHaveClass("flex", "flex-col");
    expect(list).toContainElement(screen.getByRole("listitem"));
  });
});
