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

describe("EmptyState fix 1", () => {
  it("o data-slot e o data-frame da raiz não saem das props nativas", () => {
    render(
      <EmptyState
        data-testid="raiz"
        title="Nenhum cliente"
        frame="dashed"
        {...{ "data-slot": "outro", "data-frame": "solid" }}
      />,
    );
    const root = screen.getByTestId("raiz");
    expect(root).toHaveAttribute("data-slot", "empty-state");
    expect(root).toHaveAttribute("data-frame", "dashed");
  });

  it("slotProps.action muda o botão numa instância e pelo KitDefaults", () => {
    render(
      <>
        <EmptyState
          title="Nenhum pedido"
          action={{ label: "Novo pedido", onSelect: () => {} }}
          slotProps={{ action: { color: "neutral", variant: "outlined" } }}
        />
        <KitDefaults value={{ EmptyState: { slotProps: { action: { color: "neutral" } } } }}>
          <EmptyState title="Nenhuma entrega" action={{ label: "Agendar", onSelect: () => {} }} />
        </KitDefaults>
      </>,
    );
    expect(screen.getByRole("button", { name: "Novo pedido" })).toHaveAttribute(
      "data-color",
      "neutral",
    );
    expect(screen.getByRole("button", { name: "Agendar" })).toHaveAttribute(
      "data-color",
      "neutral",
    );
  });

  it("título null não desenha o elemento do título", () => {
    render(<EmptyState data-testid="raiz" title={null} description="Sem filtros aplicados." />);
    expect(screen.getByTestId("raiz").querySelector("[data-slot=empty-state-title]")).toBeNull();
  });
});

describe("EmptyState fix 2", () => {
  it("a raiz cresce no pai flex em coluna e centraliza o corpo", () => {
    render(<EmptyState data-testid="raiz" title="Nenhuma entrega" />);
    const root = screen.getByTestId("raiz");
    expect(root).toHaveClass("flex", "flex-1", "flex-col");
    expect(root.querySelector("[data-slot=empty-state-body]")).toHaveClass("flex-1");
  });
});

describe("EmptyState inline", () => {
  it("layout inline é uma linha de texto, sem título de navegação nem moldura", () => {
    render(
      <EmptyState
        layout="inline"
        headingLevel={2}
        title="Nenhuma música neste álbum."
        description="Volte mais tarde."
      />,
    );
    const root = screen.getByText("Nenhuma música neste álbum.").closest("[data-slot=empty-state]");
    expect(root).toHaveAttribute("data-layout", "inline");
    expect(root).not.toHaveAttribute("data-frame");
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(root).toHaveTextContent("Nenhuma música neste álbum. Volte mais tarde.");
  });

  it("a ação do inline continua clicável", () => {
    render(
      <EmptyState
        layout="inline"
        title="Nenhum favorito."
        action={{ label: "Explorar", href: "/explorar" }}
      />,
    );
    expect(screen.getByRole("link", { name: "Explorar" })).toHaveAttribute("href", "/explorar");
  });
});
