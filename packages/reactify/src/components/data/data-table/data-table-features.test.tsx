import { useState, type ReactNode } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable, type DataTableProps, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import { queryItems } from "../../../lib/collection";
import { KitProvider } from "../../../lib/kit-provider";
import { preloadTableParts } from "../../../test/preload-table-parts";
// Estático, e não `import()` no `beforeAll`: em processo frio e com a máquina
// carregada, transformar o módulo passava dos 10 s do hook.
import "../table-filters";

// Os filtros da tabela montam por `lazy`: com o módulo já carregado, o
// `findBy` não esbarra na primeira transformação dele. Os recursos opcionais
// (seleção, menus, paginação) também: pré-carregados, montam sem `fallback`.
beforeAll(preloadTableParts);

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

describe("DataTable: colunas escondidas pelo app", () => {
  it("defaultHiddenColumns começa escondida e o menu avisa a troca", async () => {
    const onHiddenColumnsChange = vi.fn();
    render(
      <Products
        columnVisibility
        defaultHiddenColumns={["stock"]}
        onHiddenColumnsChange={onHiddenColumnsChange}
      />,
    );
    expect(screen.queryByRole("columnheader", { name: "Estoque" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Colunas" }));
    const stock = await screen.findByRole("menuitemcheckbox", { name: "Estoque" });
    expect(stock).not.toBeChecked();
    await userEvent.click(stock);

    expect(onHiddenColumnsChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByRole("columnheader", { name: "Estoque" })).toBeInTheDocument();
  });

  it("hiddenColumns controlado não muda sem o app", async () => {
    const onHiddenColumnsChange = vi.fn();
    render(
      <Products
        columnVisibility
        hiddenColumns={[]}
        onHiddenColumnsChange={onHiddenColumnsChange}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Colunas" }));
    await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Estoque" }));

    expect(onHiddenColumnsChange).toHaveBeenLastCalledWith(["stock"]);
    expect(screen.getByRole("columnheader", { name: "Estoque" })).toBeInTheDocument();
  });

  it("esconder a coluna do nome com onItemClick avisa em dev e ela fica à vista", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Products onItemClick={vi.fn()} defaultHiddenColumns={["name"]} />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining("hiddenColumns"));
    expect(screen.getByRole("columnheader", { name: "Produto" })).toBeInTheDocument();
    error.mockRestore();
  });
});

describe("DataTable: linha de total", () => {
  interface InvoiceRow {
    id: string;
    customer: string;
    amount: number;
  }
  // 30 faturas: as 12 primeiras do Ateliê Lume, de 1 a 12 (soma 78).
  const invoices: InvoiceRow[] = Array.from({ length: 30 }, (_, index) => ({
    id: `f${index + 1}`,
    customer: index < 12 ? "Ateliê Lume" : "Mercado Sol",
    amount: index + 1,
  }));
  const invoiceColumns: ColumnConfig<InvoiceRow>[] = [
    { id: "customer", header: "Cliente", priority: 1 },
    {
      id: "amount",
      header: "Valor",
      type: "number",
      footer: (items) => `Soma ${items.reduce((sum, invoice) => sum + invoice.amount, 0)}`,
    },
  ];

  it("footer da coluna recebe os itens filtrados de todas as páginas", () => {
    render(
      <DataTable
        items={invoices}
        columns={invoiceColumns}
        defaultState={{ pageSize: 10, filters: { customer: "Lume" } }}
      />,
    );

    // A página mostra 10 das 12; o total soma as 12.
    expect(within(screen.getAllByRole("rowgroup")[1]).getAllByRole("row")).toHaveLength(10);
    const totals = screen.getAllByRole("rowgroup")[2];
    expect(within(totals).getByText("Soma 78")).toBeInTheDocument();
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

  it("coluna escondida sai do cabeçalho, que é também a barra do cartão", async () => {
    render(<Products columns={sortable} columnVisibility />);
    await hideStock();

    expect(screen.getByRole("button", { name: "Produto" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Estoque/ })).not.toBeInTheDocument();
    // Sem o `Select` do cartão: a ordem sai só dos botões do cabeçalho.
    expect(screen.queryByRole("combobox", { name: "Ordenar por" })).not.toBeInTheDocument();
  });

  it("esconder a coluna da ordenação ativa mantém a ordem", async () => {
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
  });
});

describe("DataTable: colunas com padrão", () => {
  // Fora da ordem alfabética, para a ordem pelo cabeçalho aparecer.
  const unsorted: ProductRow[] = [products[2], products[0], products[1]];
  const names = () =>
    within(screen.getAllByRole("rowgroup")[1])
      .getAllByRole("row")
      .map((row) => within(row).getAllByRole("cell")[0].textContent ?? "");

  /** Dono do estado no modo server: os itens ficam como o "servidor" os mandou. */
  function ServerProducts({
    columns: serverColumns,
    onStateChange,
  }: {
    columns: ColumnConfig<ProductRow>[];
    onStateChange: (state: TableState) => void;
  }) {
    const [state, setState] = useState<TableState>({ page: 3, pageSize: 10, filters: {} });
    return (
      <DataTable
        mode="server"
        items={unsorted}
        columns={serverColumns}
        total={50}
        state={state}
        onStateChange={(next) => {
          onStateChange(next);
          setState(next);
        }}
      />
    );
  }

  it("coluna sem type é texto e ordena pelo cabeçalho", async () => {
    render(
      <DataTable
        items={unsorted}
        columns={[
          { id: "name", header: "Produto" },
          { id: "stock", header: "Estoque", type: "number" },
        ]}
      />,
    );
    expect(names()).toEqual(["Mochila de lona", "Caneca de cerâmica", "Garrafa térmica"]);

    await userEvent.click(screen.getByRole("button", { name: "Produto" }));

    expect(names()).toEqual(["Caneca de cerâmica", "Garrafa térmica", "Mochila de lona"]);
    expect(screen.getByRole("button", { name: "Estoque" })).toBeInTheDocument();
  });

  it("no cliente, o cabeçalho segue o padrão de sortable do motor", () => {
    const mixed: ColumnConfig<ProductRow>[] = [
      { id: "name", header: "Produto" },
      { id: "stock", header: "Estoque", type: "number", sortable: false },
      { id: "badge", header: "Selo", type: "custom", cell: (row) => <span>{row.id}</span> },
      {
        id: "level",
        header: "Nível",
        type: "custom",
        accessor: (row) => row.stock,
        cell: (row) => <span>{row.stock > 10 ? "Alto" : "Baixo"}</span>,
      },
      {
        id: "actions",
        header: "Ações",
        type: "actions",
        actions: () => [{ id: "edit", label: "Editar", onSelect: vi.fn() }],
      },
    ];
    // A ordem vinda de fora (URL) por coluna que não ordena não vale, como no motor.
    const state: TableState = {
      page: 1,
      pageSize: 10,
      filters: {},
      sort: { id: "badge", desc: true },
    };
    render(<DataTable items={unsorted} columns={mixed} defaultState={state} />);

    const sortButtons = within(screen.getAllByRole("rowgroup")[0])
      .getAllByRole("button")
      .map((button) => button.textContent);
    expect(sortButtons).toEqual(["Produto", "Nível"]);
    expect(names()).toEqual(
      queryItems(unsorted, state, { fields: mixed, locale: "pt-BR" }).items.map((row) => row.name),
    );
    expect(screen.getByRole("columnheader", { name: "Selo" })).not.toHaveAttribute("aria-sort");
  });

  it("ordem por chave que não é coluna não vale e avisa como corrigir", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <DataTable
        items={unsorted}
        columns={[{ id: "name", header: "Produto" }]}
        defaultState={{ sort: { id: "stock", desc: false } }}
      />,
    );

    expect(names()).toEqual(["Mochila de lona", "Caneca de cerâmica", "Garrafa térmica"]);
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/ordem por `stock`.*sem coluna/));
    error.mockRestore();
  });

  it("ordem por coluna que não ordena não vale e avisa como corrigir", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <DataTable
        items={unsorted}
        columns={[
          { id: "name", header: "Produto" },
          { id: "stock", header: "Estoque", type: "number", sortable: false },
        ]}
        defaultState={{ sort: { id: "stock", desc: true } }}
      />,
    );

    expect(names()).toEqual(["Mochila de lona", "Caneca de cerâmica", "Garrafa térmica"]);
    expect(error).toHaveBeenCalledWith(
      expect.stringMatching(/ordem por `stock`.*coluna não ordena/),
    );
    error.mockRestore();
  });

  it("no servidor, coluna sortable ordena pelo cabeçalho, avisa sort e volta à página 1", async () => {
    const onStateChange = vi.fn();
    render(
      <ServerProducts
        onStateChange={onStateChange}
        columns={[
          { id: "name", header: "Produto", sortable: true },
          { id: "stock", header: "Estoque", type: "number" },
        ]}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Produto" }));

    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, sort: { id: "name", desc: false } }),
    );
    // O sufixo ", crescente" do cartão entra no nome no jsdom (sem CSS).
    expect(screen.getByRole("columnheader", { name: /^Produto/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    // A ordem é a que o servidor mandou: a tabela não reordena a página.
    expect(names()).toEqual(["Mochila de lona", "Caneca de cerâmica", "Garrafa térmica"]);
  });

  it("no servidor, coluna sem sortable não ordena", () => {
    render(
      <ServerProducts
        onStateChange={vi.fn()}
        columns={[
          { id: "name", header: "Produto", sortable: true },
          { id: "stock", header: "Estoque", type: "number" },
        ]}
      />,
    );

    expect(screen.queryByRole("button", { name: "Estoque" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Produto" })).toBeInTheDocument();
  });

  it("cell troca o desenho e a coluna segue filtrando por trecho", () => {
    render(
      <DataTable
        items={products}
        columns={[
          {
            id: "name",
            header: "Produto",
            cell: (row) => <strong>{row.name.toUpperCase()}</strong>,
          },
          { id: "stock", header: "Estoque", type: "number" },
        ]}
        defaultState={{ filters: { name: "térm" } }}
      />,
    );

    expect(names()).toEqual(["GARRAFA TÉRMICA"]);
  });

  it("href na coluna de texto vira link pelo linkRenderer", () => {
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a href={href} data-router="1" {...props}>
            {children}
          </a>
        )}
      >
        <DataTable
          items={products}
          columns={[
            { id: "name", header: "Produto", href: (row) => `/produtos/${row.id}` },
            { id: "stock", header: "Estoque", type: "number" },
          ]}
        />
      </KitProvider>,
    );

    const link = screen.getByRole("link", { name: "Garrafa térmica" });
    expect(link).toHaveAttribute("href", "/produtos/p2");
    expect(link).toHaveAttribute("data-router", "1");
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
      "Pressione Enter para abrir. Use as setas para mudar de linha.",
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
        classNames={{ row: "data-selected:outline-amber-500 table-card:data-selected:shadow-none" }}
      />,
    );

    expect(bodyRow("Garrafa térmica")).toHaveClass(
      "data-selected:outline-amber-500",
      "table-card:data-selected:shadow-none",
    );
    expect(bodyRow("Garrafa térmica")).not.toHaveClass("table-card:data-selected:shadow-sm");
  });

  it("a linha com seleção diz ao leitor de tela que Espaço seleciona", () => {
    render(<Products onItemClick={vi.fn()} selection={multiple} />);

    expect(bodyRow("Caneca de cerâmica")).toHaveAccessibleDescription(
      "Pressione Enter para abrir. Espaço seleciona. Use as setas para mudar de linha.",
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

describe("DataTable: busca e filtro próprio", () => {
  const names = () =>
    within(screen.getAllByRole("rowgroup")[1])
      .getAllByRole("row")
      .map((row) => within(row).getAllByRole("cell")[0].textContent ?? "");
  // Os filtros montam por `lazy`: o campo de busca chega depois da tabela.
  const search = () => screen.findByRole("textbox", { name: "Buscar" });

  it("busca filtra pelas colunas de texto e conta como filtro", async () => {
    render(<DataTable items={products} columns={columns} search />);

    await userEvent.type(await search(), "garrafa");

    await waitFor(() => expect(names()).toEqual(["Garrafa térmica"]));
    expect(screen.getByText("1 item · 1 filtro")).toBeInTheDocument();
    const pills = screen.getByRole("list", { name: "Filtros aplicados" });
    expect(within(pills).getByText("Buscar: garrafa")).toBeInTheDocument();

    await userEvent.click(within(pills).getByRole("button", { name: "Limpar filtros" }));
    expect(names()).toHaveLength(3);
    expect(await search()).toHaveValue("");
  });

  it("a busca poda a seleção como os filtros", async () => {
    const onSelectedChange = vi.fn();
    render(
      <DataTable
        items={products}
        columns={columns}
        search
        selection={{ bulkActions: () => [], onSelectedChange }}
      />,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Caneca de cerâmica" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Garrafa térmica" }));

    await userEvent.type(await search(), "caneca");
    await waitFor(() => expect(onSelectedChange).toHaveBeenLastCalledWith(["p1"]));

    // Limpar a busca depois não devolve o que saiu.
    await userEvent.click(screen.getByRole("button", { name: "Remover filtro Buscar" }));
    expect(screen.getByRole("checkbox", { name: "Selecionar Garrafa térmica" })).not.toBeChecked();
    expect(onSelectedChange).toHaveBeenLastCalledWith(["p1"]);
  });

  it("filter do campo vence a regra e dispensa a coluna", () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const below = {
      type: "number" as const,
      name: "stock",
      label: "Estoque abaixo de",
      filter: (product: ProductRow, value: unknown) => product.stock < Number(value),
    };
    // Com a coluna de número, a regra seria a igualdade (nenhum com 10).
    const { unmount } = render(
      <DataTable
        items={products}
        columns={columns}
        filterFields={[below]}
        defaultState={{ filters: { stock: 10 } }}
      />,
    );
    expect(names()).toEqual(["Garrafa térmica", "Mochila de lona"]);
    unmount();

    // Sem coluna `stock`: o `filter` basta, sem o aviso de filtro sem coluna.
    render(
      <DataTable
        items={products}
        columns={[{ id: "name", header: "Produto" }]}
        filterFields={[below]}
        defaultState={{ filters: { stock: 10 } }}
      />,
    );
    expect(names()).toEqual(["Garrafa térmica", "Mochila de lona"]);
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("ignorado"));
    warn.mockRestore();
  });

  it("no servidor, a busca só vai ao estado", async () => {
    const onStateChange = vi.fn();
    function Server() {
      const [state, setState] = useState<TableState>({ page: 2, pageSize: 10, filters: {} });
      return (
        <DataTable
          mode="server"
          items={products}
          columns={columns}
          total={30}
          search
          state={state}
          onStateChange={(next) => {
            onStateChange(next);
            setState(next);
          }}
        />
      );
    }
    render(<Server />);

    await userEvent.type(await search(), "garrafa");

    await waitFor(() =>
      expect(onStateChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1, search: "garrafa", filters: {} }),
      ),
    );
    // A página é a que o servidor mandou: a tabela não busca nela.
    expect(names()).toHaveLength(3);
  });
});

describe("DataTable: cardBelow, skeletonRows e divider", () => {
  it("cardBelow vai ao data-card-below da raiz (padrão md; false vira none)", () => {
    const { container, rerender } = render(<Products />);
    const root = container.querySelector("[data-slot=data-table]");
    expect(root).toHaveAttribute("data-card-below", "md");
    rerender(<Products cardBelow={false} />);
    expect(root).toHaveAttribute("data-card-below", "none");
  });

  it("skeletonRows dá o número de linhas do esqueleto da primeira carga", () => {
    render(
      <Products
        skeletonRows={3}
        query={{ status: "pending", error: null, isFetching: true, refetch: vi.fn() }}
      />,
    );
    const body = document.querySelector("tbody[aria-hidden]");
    expect(body?.querySelectorAll("tr")).toHaveLength(3);
  });

  it('divider="none" tira o fio entre as linhas da tabela larga', () => {
    const { rerender } = render(<Products />);
    expect(bodyRow("Garrafa térmica")).toHaveClass("border-b");
    rerender(<Products divider="none" />);
    expect(bodyRow("Garrafa térmica")).not.toHaveClass("border-b");
  });
});
