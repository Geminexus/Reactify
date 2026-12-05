import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Col, Row } from "./row";

describe("Row e Col", () => {
  it("repassa as props nativas para a raiz da Row e da Col", () => {
    render(
      <Row data-testid="fileira" aria-label="Resumo de pedidos">
        <Col data-testid="coluna" cols={6}>
          Pedidos
        </Col>
      </Row>,
    );

    expect(screen.getByTestId("fileira")).toHaveAttribute("aria-label", "Resumo de pedidos");
    expect(screen.getByTestId("fileira")).toContainElement(screen.getByTestId("coluna"));
  });

  it("soma o className do KitDefaults ao da instância na Row e na Col", () => {
    render(
      <KitDefaults value={{ Row: { className: "custom-a" }, Col: { className: "custom-c" } }}>
        <Row data-testid="fileira" className="custom-b">
          <Col data-testid="coluna" className="custom-d">
            Pedidos
          </Col>
        </Row>
      </KitDefaults>,
    );

    expect(screen.getByTestId("fileira")).toHaveClass("custom-a", "custom-b");
    expect(screen.getByTestId("coluna")).toHaveClass("custom-c", "custom-d");
  });

  it("gap com x e y põe as duas variáveis no style", () => {
    render(<Row gap={{ x: "lg", y: "none" }} data-testid="r" />);
    const s = screen.getByTestId("r").style;
    expect(s.getPropertyValue("--rgx-base")).toBe("calc(var(--spacing) * 6)");
    expect(s.getPropertyValue("--rgy-base")).toBe("calc(var(--spacing) * 0)");
  });

  it("gap responsivo herda o lado omitido do breakpoint anterior", () => {
    render(<Row gap={{ base: "sm", md: { x: "xl" } }} data-testid="r" />);
    const s = screen.getByTestId("r").style;
    expect(s.getPropertyValue("--rgx-md")).toBe("calc(var(--spacing) * 10)");
    expect(s.getPropertyValue("--rgy-md")).toBe("calc(var(--spacing) * 2)");
  });

  it("align por breakpoint gera a classe de cada breakpoint", () => {
    render(<Row align={{ base: "start", md: "center" }} data-testid="r" />);
    expect(screen.getByTestId("r")).toHaveClass("items-start", "md:items-center");
  });

  it("justify por breakpoint gera a classe de cada breakpoint", () => {
    render(<Row justify={{ base: "start", lg: "between" }} data-testid="r" />);
    expect(screen.getByTestId("r")).toHaveClass("justify-start", "lg:justify-between");
  });

  it("cols responsivo equivale aos atalhos por breakpoint", () => {
    render(
      <Row>
        <Col cols={{ base: 12, md: 6 }} data-testid="a" />
        <Col cols={12} md={6} data-testid="b" />
      </Row>,
    );
    const a = screen.getByTestId("a");
    const b = screen.getByTestId("b");
    expect(a.className).toBe(b.className);
    expect(a.getAttribute("style")).toBe(b.getAttribute("style"));
  });

  it("atalho vence cols por breakpoint no mesmo breakpoint e avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <Row>
          <Col cols={{ base: 12, md: 3 }} md={6} data-testid="a" />
          <Col cols={12} md={6} data-testid="b" />
        </Row>,
      );
      expect(screen.getByTestId("a").className).toBe(screen.getByTestId("b").className);
      expect(error).toHaveBeenCalledWith(
        "Col: `md` aparece em `cols` e como atalho; o atalho `md` vence.",
      );
    } finally {
      error.mockRestore();
    }
  });

  it("avisa uma vez só por mensagem, mesmo com várias renderizações", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const { rerender } = render(<Col cols={{ lg: 3 }} lg={6} />);
      rerender(<Col cols={{ lg: 3 }} lg={6} />);
      rerender(<Col cols={{ lg: 3 }} lg={6} />);
      const warnings = error.mock.calls.filter(([message]) => String(message).includes("`lg`"));
      expect(warnings).toHaveLength(1);
    } finally {
      error.mockRestore();
    }
  });

  it("gap sem base parte do md e liga só o base e os breakpoints dados", () => {
    render(<Row gap={{ md: "lg" }} data-testid="r" />);
    const root = screen.getByTestId("r");
    expect(root.style.getPropertyValue("--rgx-base")).toBe("calc(var(--spacing) * 4)");
    expect(root.style.getPropertyValue("--rgx-md")).toBe("calc(var(--spacing) * 6)");
    expect(root.style.getPropertyValue("--rgx-sm")).toBe("");
    expect(root.className).toContain("[--row-gap-x:var(--rgx-base)]");
    expect(root.className).toContain("md:[--row-gap-x:var(--rgx-md)]");
    expect(root.className).not.toContain("sm:[--row-gap-x");
    expect(root.className).not.toContain("lg:[--row-gap-x");
  });

  it("render troca a tag da Row e da Col", () => {
    render(
      <Row render={<ul />}>
        <Col render={<li />}>Pedido 1042</Col>
      </Row>,
    );
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveTextContent("Pedido 1042");
  });

  it("alignSelf da Col aceita valor por breakpoint", () => {
    render(
      <Row>
        <Col alignSelf={{ base: "stretch", lg: "end" }} data-testid="c" />
      </Row>,
    );
    expect(screen.getByTestId("c")).toHaveClass("self-stretch", "lg:self-end");
  });
});
