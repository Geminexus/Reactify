import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable, type DataTableProps, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import { queryItems } from "../../../lib/collection";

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
    items: products,
    columns,
    getItemId: (row: ProductRow) => row.id,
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
  it("clicar numa célula chama onItemClick com a linha", async () => {
    const onItemClick = vi.fn();
    render(<Products onItemClick={onItemClick} />);

    await userEvent.click(within(bodyRow("Mochila de lona")).getByText("Mochila de lona"));

    expect(onItemClick).toHaveBeenCalledTimes(1);
    expect(onItemClick).toHaveBeenCalledWith(products[2]);
  });

  it("clicar no checkbox da linha marca sem chamar onItemClick", async () => {
    const onItemClick = vi.fn();
    render(<Products onItemClick={onItemClick} selection={{ bulkActions: () => [] }} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Garrafa térmica" }));

    expect(screen.getByRole("checkbox", { name: "Selecionar Garrafa térmica" })).toBeChecked();
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("o botão de expandir não chama onItemClick", async () => {
    const onItemClick = vi.fn();
    render(<Products onItemClick={onItemClick} renderExpanded={(row) => row.name} />);

    await userEvent.click(screen.getByRole("button", { name: "Detalhes de Caneca de cerâmica" }));

    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("escolher um item do menu de ações da linha não chama onItemClick", async () => {
    const onItemClick = vi.fn();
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
    render(<Products columns={withActions} onItemClick={onItemClick} />);

    await userEvent.click(screen.getByRole("button", { name: "Ações de Garrafa térmica" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Arquivar" }));

    expect(onArchive).toHaveBeenCalledTimes(1);
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("um link dentro da célula não chama onItemClick", async () => {
    const onItemClick = vi.fn();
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
    render(<Products columns={withLink} onItemClick={onItemClick} />);

    await userEvent.click(screen.getByRole("link", { name: "Ver Mochila de lona" }));

    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("a linha clicável diz ao leitor de tela que Enter abre", () => {
    render(<Products onItemClick={vi.fn()} />);

    expect(bodyRow("Caneca de cerâmica")).toHaveAccessibleDescription(
      "Pressione Enter para abrir.",
    );
  });

  it("Enter na linha focada chama onItemClick", async () => {
    const onItemClick = vi.fn();
    render(<Products onItemClick={onItemClick} />);
    bodyRow("Caneca de cerâmica").focus();

    await userEvent.keyboard("{Enter}");

    expect(onItemClick).toHaveBeenCalledWith(products[0]);
  });
});

describe("DataTable: seleção pela linha", () => {
  const multiple = { bulkActions: () => [] };
  const selectedRows = () =>
    within(screen.getAllByRole("rowgroup")[1])
      .getAllByRole("row")
      .filter((row) => row.getAttribute("aria-selected") === "true");
  const clickCell = (name: string) => userEvent.click(within(bodyRow(name)).getByText(name));

  it("sem linha marcada, clicar na célula chama onItemClick e não marca", async () => {
    const onItemClick = vi.fn();
    render(<Products onItemClick={onItemClick} selection={multiple} />);

    await clickCell("Garrafa térmica");

    expect(onItemClick).toHaveBeenCalledWith(products[1]);
    expect(selectedRows()).toEqual([]);
  });

  it("com uma linha marcada, clicar noutra marca sem chamar onItemClick, e de novo desmarca", async () => {
    const onItemClick = vi.fn();
    render(<Products onItemClick={onItemClick} selection={multiple} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Caneca de cerâmica" }));

    await clickCell("Garrafa térmica");
    expect(bodyRow("Garrafa térmica")).toHaveAttribute("aria-selected", "true");
    expect(onItemClick).not.toHaveBeenCalled();

    await clickCell("Garrafa térmica");
    expect(bodyRow("Garrafa térmica")).toHaveAttribute("aria-selected", "false");
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("com selectOnRowClick false, o clique continua abrindo a linha", async () => {
    const onItemClick = vi.fn();
    render(
      <Products onItemClick={onItemClick} selection={{ ...multiple, selectOnRowClick: false }} />,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Caneca de cerâmica" }));

    await clickCell("Garrafa térmica");

    expect(onItemClick).toHaveBeenCalledWith(products[1]);
    expect(bodyRow("Garrafa térmica")).toHaveAttribute("aria-selected", "false");
  });

  it("Espaço na linha focada marca, e Enter abre", async () => {
    const onItemClick = vi.fn();
    render(<Products onItemClick={onItemClick} selection={multiple} />);
    bodyRow("Garrafa térmica").focus();

    await userEvent.keyboard(" ");
    expect(bodyRow("Garrafa térmica")).toHaveAttribute("aria-selected", "true");
    expect(onItemClick).not.toHaveBeenCalled();

    await userEvent.keyboard("{Enter}");
    expect(onItemClick).toHaveBeenCalledWith(products[1]);
  });

  it("sem onItemClick, clicar na célula marca, na múltipla e na única", async () => {
    const { unmount } = render(<Products selection={multiple} />);
    await clickCell("Garrafa térmica");
    expect(bodyRow("Garrafa térmica")).toHaveAttribute("aria-selected", "true");
    unmount();

    render(<Products selection={{ mode: "single" }} />);
    await clickCell("Mochila de lona");
    expect(screen.getByRole("radio", { name: "Selecionar Mochila de lona" })).toBeChecked();
  });

  it("sem onItemClick e com selectOnRowClick false, o clique na célula não marca", async () => {
    render(<Products selection={{ ...multiple, selectOnRowClick: false }} />);

    await clickCell("Garrafa térmica");

    expect(selectedRows()).toEqual([]);
  });

  it("segurar o Enter não abre a linha de novo a cada repetição da tecla", () => {
    const onItemClick = vi.fn();
    render(<Products onItemClick={onItemClick} />);
    const row = bodyRow("Garrafa térmica");

    fireEvent.keyDown(row, { key: "Enter" });
    fireEvent.keyDown(row, { key: "Enter", repeat: true });

    expect(onItemClick).toHaveBeenCalledTimes(1);
  });

  it("segurar o Espaço não alterna de novo a cada repetição da tecla", () => {
    render(<Products selection={multiple} />);
    const row = bodyRow("Garrafa térmica");

    fireEvent.keyDown(row, { key: " " });
    fireEvent.keyDown(row, { key: " ", repeat: true });

    expect(bodyRow("Garrafa térmica")).toHaveAttribute("aria-selected", "true");
  });

  it("a classe da instância para a linha marcada chega à linha e vence a do kit", async () => {
    render(
      <Products
        selection={multiple}
        classNames={{ row: "data-selected:bg-amber-50 data-selected:outline-amber-500" }}
      />,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Garrafa térmica" }));

    expect(bodyRow("Garrafa térmica")).toHaveClass(
      "data-selected:bg-amber-50",
      "data-selected:outline-amber-500",
    );
  });

  it("na seleção única, o contorno e a sombra da instância vencem os do kit", () => {
    render(
      <Products
        selection={{ mode: "single" }}
        classNames={{ row: "data-selected:outline-amber-500 @max-2xl:data-selected:shadow-none" }}
      />,
    );

    expect(bodyRow("Garrafa térmica")).toHaveClass(
      "data-selected:outline-amber-500",
      "@max-2xl:data-selected:shadow-none",
    );
    expect(bodyRow("Garrafa térmica")).not.toHaveClass("@max-2xl:data-selected:shadow-sm");
  });

  it("a linha com seleção diz ao leitor de tela que Espaço seleciona", () => {
    render(<Products onItemClick={vi.fn()} selection={multiple} />);

    expect(bodyRow("Caneca de cerâmica")).toHaveAccessibleDescription(
      "Pressione Enter para abrir. Espaço seleciona.",
    );
  });

  it("seleção única: o radio marca, troca e desmarca, e aria-selected acompanha", async () => {
    render(<Products selection={{ mode: "single" }} />);
    const radio = (name: string) => screen.getByRole("radio", { name: `Selecionar ${name}` });
    expect(screen.getByRole("columnheader", { name: "Seleção" })).toBeInTheDocument();

    await userEvent.click(radio("Caneca de cerâmica"));
    expect(radio("Caneca de cerâmica")).toBeChecked();
    expect(selectedRows()).toEqual([bodyRow("Caneca de cerâmica")]);

    await userEvent.click(radio("Garrafa térmica"));
    expect(radio("Caneca de cerâmica")).not.toBeChecked();
    expect(bodyRow("Caneca de cerâmica")).toHaveAttribute("aria-selected", "false");
    expect(bodyRow("Garrafa térmica")).toHaveAttribute("aria-selected", "true");

    await userEvent.click(radio("Garrafa térmica"));
    expect(selectedRows()).toEqual([]);
    expect(bodyRow("Mochila de lona")).toHaveAttribute("aria-selected", "false");
  });
});

describe("DataTable: filtro e ordem pelo motor de dados", () => {
  interface DeliveryRow {
    id: string;
    customer: string;
    /** Data e hora em texto ISO, como chega de uma API. */
    scheduledAt: string;
    status: "late" | "route" | "done";
    weight: number;
  }

  const deliveries: DeliveryRow[] = [
    {
      id: "e1",
      customer: "Padaria São João",
      scheduledAt: "2026-03-08T18:40:00",
      status: "done",
      weight: 12,
    },
    {
      id: "e2",
      customer: "Mercado Boa Vista",
      scheduledAt: "2026-03-09T08:15:00",
      status: "route",
      weight: 40,
    },
    {
      id: "e3",
      customer: "Livraria Central",
      scheduledAt: "2026-03-09T16:30:00",
      status: "late",
      weight: 3,
    },
    {
      id: "e4",
      customer: "Ótica Avenida",
      scheduledAt: "2026-03-10T10:00:00",
      status: "route",
      weight: 21,
    },
  ];

  const deliveryColumns: ColumnConfig<DeliveryRow>[] = [
    { id: "customer", header: "Cliente", type: "text", priority: 1, sortable: true },
    { id: "scheduledAt", header: "Agendada", type: "date", sortable: true },
    {
      id: "status",
      header: "Situação",
      type: "status",
      sortable: true,
      statuses: {
        late: { label: "Atrasada", color: "danger" },
        route: { label: "Em rota", color: "progress" },
        done: { label: "Entregue", color: "success" },
      },
    },
    { id: "weight", header: "Peso", type: "number", format: "integer", sortable: true },
  ];

  const customers = () =>
    within(screen.getAllByRole("rowgroup")[1])
      .getAllByRole("row")
      .map((row) => within(row).getAllByRole("cell")[0].textContent ?? "");

  it("filtro de data no modo cliente acha o pedido do dia", () => {
    render(
      <DataTable
        items={deliveries}
        columns={deliveryColumns}
        defaultState={{ filters: { scheduledAt: "2026-03-09" } }}
      />,
    );

    expect(customers()).toEqual(["Mercado Boa Vista", "Livraria Central"]);
  });

  it("a DataTable e o motor dão a mesma ordem para os mesmos itens e estado", () => {
    const sorts = deliveryColumns.flatMap((column) => [
      { id: column.id, desc: false },
      { id: column.id, desc: true },
    ]);
    for (const sort of sorts) {
      const state: TableState = { page: 1, pageSize: 10, filters: {}, sort };
      const { unmount } = render(
        <DataTable items={deliveries} columns={deliveryColumns} defaultState={state} />,
      );
      const fromEngine = queryItems(deliveries, state, {
        fields: deliveryColumns,
        locale: "pt-BR",
      }).items.map((row) => row.customer);

      expect(customers(), `${sort.id} ${sort.desc ? "desc" : "asc"}`).toEqual(fromEngine);
      unmount();
    }
  });
});
