import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable, type DataTableProps, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";

// Recursos da tabela: colunas escondíveis, linha expansível e clique na linha.

interface ProductRow {
  id: string;
  name: string;
  stock: number;
}

const products: ProductRow[] = [
  { id: "p1", name: "Caneca de cerâmica", stock: 42 },
  { id: "p2", name: "Garrafa térmica", stock: 7 },
  { id: "p3", name: "Mochila de lona", stock: 0 },
];

const columns: ColumnConfig<ProductRow>[] = [
  { id: "name", header: "Produto", type: "text", priority: 1 },
  { id: "stock", header: "Estoque", type: "number", format: "integer" },
];

const success = { status: "success" as const, error: null, isFetching: false, refetch: vi.fn() };

function Products(props: Partial<DataTableProps<ProductRow>>) {
  const [state, setState] = useState<TableState>({ page: 1, pageSize: 10, filters: {} });
  const tableProps = {
    mode: "client",
    rows: products,
    columns,
    getRowId: (row: ProductRow) => row.id,
    query: success,
    empty: { title: "Nenhum produto ainda" },
    ...props,
    state,
    onStateChange: setState,
  } as DataTableProps<ProductRow>;
  return <DataTable<ProductRow> {...tableProps} />;
}

function bodyRow(name: string): HTMLElement {
  const [, body] = screen.getAllByRole("rowgroup");
  const row = within(body)
    .getAllByRole("row")
    .find((candidate) => within(candidate).queryByText(name));
  if (!row) throw new Error(`Linha "${name}" não encontrada.`);
  return row;
}

describe("DataTable: colunas", () => {
  it("esconder uma coluna pelo menu tira a coluna da tabela", async () => {
    render(<Products columnVisibility />);
    expect(screen.getByRole("columnheader", { name: "Estoque" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Colunas" }));
    await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Estoque" }));

    expect(screen.queryByRole("columnheader", { name: "Estoque" })).not.toBeInTheDocument();
    expect(within(bodyRow("Garrafa térmica")).queryByText("7")).not.toBeInTheDocument();
  });

  it("a última coluna visível não pode ser escondida", async () => {
    render(<Products columnVisibility />);
    await userEvent.click(screen.getByRole("button", { name: "Colunas" }));
    await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Estoque" }));

    expect(screen.getByRole("menuitemcheckbox", { name: "Produto" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });
});

describe("DataTable: colunas e ordenação do cartão", () => {
  const sortable: ColumnConfig<ProductRow>[] = [
    { id: "name", header: "Produto", type: "text", priority: 1, sortable: true },
    { id: "stock", header: "Estoque", type: "number", format: "integer", sortable: true },
  ];

  async function hideStock() {
    await userEvent.click(screen.getByRole("button", { name: "Colunas" }));
    await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Estoque" }));
    await userEvent.keyboard("{Escape}");
  }

  async function sortOptions(): Promise<string[]> {
    await userEvent.click(screen.getByRole("combobox", { name: "Ordenar por" }));
    const options = (await screen.findAllByRole("option")).map((option) => option.textContent);
    await userEvent.keyboard("{Escape}");
    return options.map((text) => text ?? "");
  }

  it("coluna escondida sai do seletor de ordenação", async () => {
    render(<Products columns={sortable} columnVisibility />);
    await hideStock();

    expect(await sortOptions()).toEqual([
      "Sem ordenação",
      "Produto, crescente",
      "Produto, decrescente",
    ]);
  });

  it("esconder a coluna da ordenação ativa mantém a ordem e a opção no seletor", async () => {
    render(<Products columns={sortable} columnVisibility />);
    await userEvent.click(screen.getByRole("button", { name: "Estoque" }));
    const sorted = ["Caneca de cerâmica", "Garrafa térmica", "Mochila de lona"];
    const order = () =>
      within(screen.getAllByRole("rowgroup")[1])
        .getAllByRole("row")
        .map((row) => sorted.find((name) => within(row).queryByText(name)));
    const before = order();

    await hideStock();

    expect(order()).toEqual(before);
    expect(await sortOptions()).toContain("Estoque, decrescente");
  });
});

describe("DataTable: linha expansível", () => {
  const renderExpanded = (row: ProductRow): ReactNode => <p>Ficha técnica de {row.name}</p>;

  it("expandir uma linha mostra o conteúdo, e recolher o esconde", async () => {
    render(<Products renderExpanded={renderExpanded} />);
    const toggle = screen.getByRole("button", { name: "Detalhes de Garrafa térmica" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Ficha técnica de Garrafa térmica")).not.toBeInTheDocument();

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const panel = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    expect(panel).toHaveTextContent("Ficha técnica de Garrafa térmica");
    expect(screen.queryByText("Ficha técnica de Caneca de cerâmica")).not.toBeInTheDocument();

    await userEvent.click(toggle);
    expect(screen.queryByText("Ficha técnica de Garrafa térmica")).not.toBeInTheDocument();
  });
});

describe("DataTable: clique na linha", () => {
  it("clicar numa célula chama onRowClick com a linha", async () => {
    const onRowClick = vi.fn();
    render(<Products onRowClick={onRowClick} />);

    await userEvent.click(within(bodyRow("Mochila de lona")).getByText("Mochila de lona"));

    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledWith(products[2]);
  });

  it("clicar no checkbox da linha marca sem chamar onRowClick", async () => {
    const onRowClick = vi.fn();
    render(<Products onRowClick={onRowClick} selection={{ bulkActions: () => [] }} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Garrafa térmica" }));

    expect(screen.getByRole("checkbox", { name: "Selecionar Garrafa térmica" })).toBeChecked();
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("o botão de expandir não chama onRowClick", async () => {
    const onRowClick = vi.fn();
    render(<Products onRowClick={onRowClick} renderExpanded={(row) => row.name} />);

    await userEvent.click(screen.getByRole("button", { name: "Detalhes de Caneca de cerâmica" }));

    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("escolher um item do menu de ações da linha não chama onRowClick", async () => {
    const onRowClick = vi.fn();
    const onArchive = vi.fn();
    const withActions: ColumnConfig<ProductRow>[] = [
      ...columns,
      {
        id: "actions",
        header: "Ações",
        type: "actions",
        actions: () => [{ id: "archive", label: "Arquivar", onSelect: onArchive }],
      },
    ];
    render(<Products columns={withActions} onRowClick={onRowClick} />);

    await userEvent.click(screen.getByRole("button", { name: "Ações de Garrafa térmica" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Arquivar" }));

    expect(onArchive).toHaveBeenCalledTimes(1);
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("um link dentro da célula não chama onRowClick", async () => {
    const onRowClick = vi.fn();
    const withLink: ColumnConfig<ProductRow>[] = [
      ...columns,
      {
        id: "page",
        header: "Página",
        type: "custom",
        // O destino é âncora local: o clique não troca a página do teste.
        cell: (row) => <a href={`#${row.id}`}>Ver {row.name}</a>,
      },
    ];
    render(<Products columns={withLink} onRowClick={onRowClick} />);

    await userEvent.click(screen.getByRole("link", { name: "Ver Mochila de lona" }));

    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("a linha clicável diz ao leitor de tela que Enter abre", () => {
    render(<Products onRowClick={vi.fn()} />);

    expect(bodyRow("Caneca de cerâmica")).toHaveAccessibleDescription(
      "Pressione Enter para abrir.",
    );
  });

  it("Enter na linha focada chama onRowClick", async () => {
    const onRowClick = vi.fn();
    render(<Products onRowClick={onRowClick} />);
    bodyRow("Caneca de cerâmica").focus();

    await userEvent.keyboard("{Enter}");

    expect(onRowClick).toHaveBeenCalledWith(products[0]);
  });
});
