import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("o bloco simples é decorativo e não anuncia carregamento", () => {
    render(<Skeleton className="h-4 w-32" />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("o preset anuncia o carregamento da região", () => {
    render(<Skeleton preset="text" lines={4} />);

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
  });

  it("o aria-label de quem usa vira o nome do carregamento", () => {
    render(<Skeleton preset="list" rows={2} aria-label="Carregando clientes" />);

    expect(screen.getByRole("status", { name: "Carregando clientes" })).toBeInTheDocument();
  });

  it("um aria-label indefinido não apaga o nome padrão", () => {
    // Quem repassa props opcionais manda a chave com `undefined`.
    const props: { "aria-label"?: string } = { "aria-label": undefined };
    render(<Skeleton preset="card" {...props} />);

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
  });

  it("a tabela por número tem tantas colunas quanto o pedido", () => {
    render(<Skeleton preset="table" columns={5} rows={3} />);

    const loading = screen.getByRole("status", { name: "Carregando" });
    expect(within(loading).getAllByRole("columnheader", { hidden: true })).toHaveLength(5);
  });

  it("a tabela por descrição repete o cabeçalho real das colunas", () => {
    render(
      <Skeleton
        preset="table"
        columns={[
          { header: "Produto", width: "10rem" },
          { header: "Estoque", width: "3rem", align: "end" },
        ]}
      />,
    );

    const headers = within(screen.getByRole("status")).getAllByRole("columnheader", {
      hidden: true,
    });
    expect(headers.map((header) => header.textContent)).toEqual(["Produto", "Estoque"]);
  });
});
