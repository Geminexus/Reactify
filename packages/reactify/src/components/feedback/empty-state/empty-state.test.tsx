import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Card } from "../../content/card/card";
import { KitDefaults } from "../../../lib/kit-defaults";
import { EmptyState } from "./empty-state";

describe("EmptyState", () => {
  it("sem headingLevel, o título não é título de navegação", () => {
    render(<EmptyState title="Nenhum pedido hoje" />);
    expect(screen.getByText("Nenhum pedido hoje")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("com headingLevel, o título é o h do nível", () => {
    render(<EmptyState title="Página não encontrada" headingLevel={1} />);
    expect(screen.getByRole("heading", { level: 1, name: "Página não encontrada" })).toBeVisible();
  });

  it("o headingLevel do KitDefaults vale quando a instância não diz", () => {
    render(
      <KitDefaults value={{ EmptyState: { headingLevel: 3 } }}>
        <EmptyState title="Nenhuma entrega" />
      </KitDefaults>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Nenhuma entrega" })).toBeVisible();
  });

  it("a moldura é cheia fora de um Card e some dentro dele", () => {
    render(
      <>
        <EmptyState data-testid="fora" title="Nenhum cliente" />
        <Card title="Clientes">
          <EmptyState data-testid="dentro" title="Nenhum cliente" />
        </Card>
      </>,
    );
    expect(screen.getByTestId("fora")).toHaveAttribute("data-frame", "solid");
    expect(screen.getByTestId("dentro")).toHaveAttribute("data-frame", "none");
  });

  it("a prop e o padrão vencem o contexto do Card", () => {
    render(
      <Card title="Estoque">
        <EmptyState data-testid="prop" title="Solte as planilhas aqui" frame="dashed" />
        <KitDefaults value={{ EmptyState: { frame: "solid" } }}>
          <EmptyState data-testid="padrao" title="Nenhum produto" />
        </KitDefaults>
      </Card>,
    );
    expect(screen.getByTestId("prop")).toHaveAttribute("data-frame", "dashed");
    expect(screen.getByTestId("padrao")).toHaveAttribute("data-frame", "solid");
  });

  it("a descrição aceita bloco e o conteúdo extra entra abaixo da ação", () => {
    render(
      <EmptyState
        title="Nenhuma fatura"
        description={
          <ul aria-label="Dicas">
            <li>Emita a primeira fatura</li>
          </ul>
        }
        action={{ label: "Emitir fatura", onSelect: () => {} }}
      >
        <a href="/ajuda">Como emitir</a>
      </EmptyState>,
    );
    const tips = screen.getByRole("list", { name: "Dicas" });
    expect(tips.closest("p")).toBeNull();
    const action = screen.getByRole("button", { name: "Emitir fatura" });
    const help = screen.getByRole("link", { name: "Como emitir" });
    expect(action.compareDocumentPosition(help) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
