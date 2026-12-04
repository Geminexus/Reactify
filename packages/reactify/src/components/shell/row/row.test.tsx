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

  it("gap responsivo herda o lado omitido do corte anterior", () => {
    render(<Row gap={{ base: "sm", md: { x: "xl" } }} data-testid="r" />);
    const s = screen.getByTestId("r").style;
    expect(s.getPropertyValue("--rgx-md")).toBe("calc(var(--spacing) * 10)");
    expect(s.getPropertyValue("--rgy-md")).toBe("calc(var(--spacing) * 2)");
  });

  it("align por corte gera a classe de cada corte", () => {
    render(<Row align={{ base: "start", md: "center" }} data-testid="r" />);
    expect(screen.getByTestId("r")).toHaveClass("items-start", "md:items-center");
  });

  it("justify por corte gera a classe de cada corte", () => {
    render(<Row justify={{ base: "start", lg: "between" }} data-testid="r" />);
    expect(screen.getByTestId("r")).toHaveClass("justify-start", "lg:justify-between");
  });

  it("cols responsivo equivale aos atalhos por corte", () => {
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

  it("atalho vence cols por corte no mesmo corte e avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Row>
        <Col cols={{ base: 12, md: 3 }} md={6} data-testid="a" />
        <Col cols={12} md={6} data-testid="b" />
      </Row>,
    );
    expect(screen.getByTestId("a").className).toBe(screen.getByTestId("b").className);
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it("alignSelf da Col aceita valor por corte", () => {
    render(
      <Row>
        <Col alignSelf={{ base: "stretch", lg: "end" }} data-testid="c" />
      </Row>,
    );
    expect(screen.getByTestId("c")).toHaveClass("self-stretch", "lg:self-end");
  });
});
