import { render, screen } from "@testing-library/react";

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
});
