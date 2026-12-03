import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Card } from "./card";

describe("Card como seção", () => {
  it("com headingLevel, expõe region nomeada e heading do nível", () => {
    render(
      <Card title="Itens" headingLevel={3}>
        conteúdo
      </Card>,
    );
    expect(screen.getByRole("region", { name: "Itens" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Itens" })).toBeInTheDocument();
  });

  it("sem headingLevel, não há region", () => {
    render(<Card title="Itens">conteúdo</Card>);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("headerActions fica no cabeçalho e recebe classNames.headerActions", () => {
    render(
      <Card
        title="Itens"
        headerActions={<button>Adicionar item</button>}
        classNames={{ headerActions: "custom-header-actions" }}
      >
        conteúdo
      </Card>,
    );
    const button = screen.getByRole("button", { name: "Adicionar item" });
    const container = button.parentElement as HTMLElement;
    expect(container).toHaveClass("custom-header-actions");
    expect(within(container.parentElement as HTMLElement).getByText("Itens")).toBeInTheDocument();
  });

  it("sem headingLevel, preserva o aria-labelledby do consumidor", () => {
    render(
      <Card title="Itens" aria-labelledby="externo" data-testid="raiz">
        conteúdo
      </Card>,
    );
    expect(screen.getByTestId("raiz")).toHaveAttribute("aria-labelledby", "externo");
  });

  it("repassa props nativas à raiz", () => {
    render(<Card data-testid="raiz">conteúdo</Card>);
    expect(screen.getByTestId("raiz")).toHaveTextContent("conteúdo");
  });
});
