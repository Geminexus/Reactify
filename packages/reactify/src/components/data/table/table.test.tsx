import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Table, type TableColumn } from "./table";

interface OrderItem {
  id: string;
  produto: string;
  quantidade: number;
  total: number;
}

const items: OrderItem[] = [
  { id: "1", produto: "Café torrado 500 g", quantidade: 12, total: 478.8 },
  { id: "2", produto: "Leite integral 1 l", quantidade: 48, total: 287.52 },
];

const columns: TableColumn<OrderItem>[] = [
  { id: "produto", header: "Produto", footer: "Total" },
  { id: "quantidade", header: "Qtd", format: "integer" },
  { id: "total", header: "Total", format: "currency", footer: "R$ 766,32" },
];

describe("Table", () => {
  it("é uma tabela com nome, cabeçalhos de coluna e a primeira coluna nomeando a linha", () => {
    render(<Table label="Itens do pedido" items={items} columns={columns} />);
    const table = screen.getByRole("table", { name: "Itens do pedido" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((cell) => cell.textContent),
    ).toEqual(["Produto", "Qtd", "Total"]);
    expect(
      within(table).getByRole("rowheader", { name: "Café torrado 500 g" }),
    ).toBeInTheDocument();
  });

  it("`format` escreve o número no locale do provider e alinha a coluna ao fim", () => {
    render(<Table label="Itens do pedido" items={items} columns={columns} />);
    const cell = screen.getByText("R$ 478,80");
    expect(cell).toHaveAttribute("data-align", "end");
    expect(cell).toHaveClass("tabular-nums");
  });

  it("a linha de totais aparece quando alguma coluna tem `footer`", () => {
    const { rerender } = render(<Table label="Itens" items={items} columns={columns} />);
    expect(screen.getByRole("rowheader", { name: "Total" })).toBeInTheDocument();
    expect(screen.getByText("R$ 766,32")).toBeInTheDocument();
    rerender(
      <Table label="Itens" items={items} columns={[{ id: "produto", header: "Produto" }]} />,
    );
    expect(screen.queryByText("R$ 766,32")).not.toBeInTheDocument();
  });

  it("`onItemClick`: a linha é parada de Tab e abre no clique, no Enter e no espaço", async () => {
    const onItemClick = vi.fn();
    render(<Table label="Itens" items={items} columns={columns} onItemClick={onItemClick} />);
    const row = screen.getAllByRole("row")[1];
    await userEvent.click(row);
    expect(onItemClick).toHaveBeenLastCalledWith(items[0]);
    row.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onItemClick).toHaveBeenCalledTimes(3);
  });

  it("o clique num botão de dentro da célula não abre a linha", async () => {
    const onItemClick = vi.fn();
    const onRemove = vi.fn();
    render(
      <Table
        label="Itens"
        items={items}
        onItemClick={onItemClick}
        columns={[
          { id: "produto", header: "Produto" },
          {
            id: "acao",
            header: "Ação",
            accessor: () => (
              <button type="button" onClick={onRemove}>
                Remover
              </button>
            ),
          },
        ]}
      />,
    );
    await userEvent.click(screen.getAllByRole("button", { name: "Remover" })[0]);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("`itemHref`: a célula que nomeia a linha vira o link do item", () => {
    render(
      <Table
        label="Itens"
        items={items}
        columns={columns}
        itemHref={(item) => `/produtos/${item.id}`}
      />,
    );
    expect(screen.getByRole("link", { name: "Café torrado 500 g" })).toHaveAttribute(
      "href",
      "/produtos/1",
    );
  });

  it("sem linhas, mostra o vazio do idioma numa célula que ocupa todas as colunas", () => {
    render(<Table label="Parcelas" items={[]} columns={columns} />);
    const cell = screen.getByText("Nenhum item");
    expect(cell).toHaveAttribute("colspan", "3");
  });

  it("sem `label` nem `caption`, avisa em dev; a `caption` nomeia a tabela", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Table items={items} columns={columns} />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("não tem nome"));
    error.mockRestore();
    render(<Table caption="Itens do pedido 1042" items={items} columns={columns} />);
    expect(screen.getByRole("table", { name: "Itens do pedido 1042" })).toBeInTheDocument();
  });

  it("com o cabeçalho preso, a caixa que rola para baixo é região com nome e parada de Tab", () => {
    // O jsdom não tem layout: o estouro da altura se simula pelas medidas.
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
    const { unmount } = render(
      <Table label="Itens do pedido" items={items} columns={columns} stickyHeader />,
    );
    expect(screen.getByRole("region", { name: "Itens do pedido" })).toHaveAttribute(
      "tabindex",
      "0",
    );
    unmount();
    // Sem o cabeçalho preso a caixa não rola para baixo: a altura não a torna região.
    render(<Table label="Itens do pedido" items={items} columns={columns} />);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
