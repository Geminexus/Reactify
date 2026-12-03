import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable, type DataTableProps, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import type { FilterFieldConfig } from "../table-filters";
import { statusPresets } from "../status-badge/status-badge";
import { KitDefaults } from "../../../lib/kit-defaults";

interface ProductRow {
  id: string;
  name: string;
  sold: number;
}

const products: ProductRow[] = [
  { id: "p1", name: "Caderno pautado", sold: 12 },
  { id: "p2", name: "Abajur de mesa", sold: 40 },
  { id: "p3", name: "Cabide de madeira", sold: 3 },
  { id: "p4", name: "Caderno espiral", sold: 7 },
  { id: "p5", name: "Bule de cerâmica", sold: 21 },
];

const columns: ColumnConfig<ProductRow>[] = [
  { id: "name", header: "Nome", type: "text", accessor: (row) => row.name, sortable: true },
  { id: "sold", header: "Vendidos", type: "number", format: "integer", sortable: true },
];

const nameFilter: FilterFieldConfig[] = [{ type: "text", name: "name", label: "Buscar por nome" }];

const successQuery = {
  status: "success" as const,
  error: null,
  isFetching: false,
  refetch: vi.fn(),
};

const initialState: TableState = { page: 1, pageSize: 10, filters: {} };

type HarnessProps = Partial<DataTableProps<ProductRow>> & { onChange?: (s: TableState) => void };

/** Dono do estado, como a tela do app consumidor faria (ligada à URL, por exemplo). */
function Harness({ onChange, state: start = initialState, ...props }: HarnessProps) {
  const [state, setState] = useState(start);
  // O teste escolhe o modo e o `total` por props; o cast junta os padrões à união.
  const tableProps = {
    mode: "client",
    rows: products,
    columns,
    getRowId: (row: ProductRow) => row.id,
    query: successQuery,
    empty: { title: "Nenhum produto ainda" },
    ...props,
    state,
    onStateChange: (next: TableState) => {
      onChange?.(next);
      setState(next);
    },
  } as DataTableProps<ProductRow>;
  return <DataTable<ProductRow> {...tableProps} />;
}

/** Texto da primeira coluna de dados de cada linha do corpo, na ordem da tela. */
function firstColumn(): string[] {
  const [, body] = screen.getAllByRole("rowgroup");
  return within(body)
    .getAllByRole("row")
    .map((row) => within(row).getAllByRole("cell")[0].textContent ?? "");
}

describe("DataTable no modo cliente", () => {
  // Número começa do maior (padrão do TanStack Table para colunas numéricas);
  // texto começa de A a Z.
  it("ordena pela coluna ordenável e inverte no segundo clique", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "Vendidos" }));
    expect(firstColumn()).toEqual([
      "Abajur de mesa",
      "Bule de cerâmica",
      "Caderno pautado",
      "Caderno espiral",
      "Cabide de madeira",
    ]);

    await userEvent.click(screen.getByRole("button", { name: "Vendidos" }));
    expect(firstColumn()[0]).toBe("Cabide de madeira");

    await userEvent.click(screen.getByRole("button", { name: "Nome" }));
    expect(firstColumn()[0]).toBe("Abajur de mesa");
    expect(firstColumn()[4]).toBe("Caderno pautado");
  });

  it("coluna de texto com ordem padrão decrescente inverte no clique, sem perder a ordem", async () => {
    const onChange = vi.fn();
    render(
      <Harness state={{ ...initialState, sort: { id: "name", desc: true } }} onChange={onChange} />,
    );
    expect(firstColumn()[0]).toBe("Caderno pautado");

    await userEvent.click(screen.getByRole("button", { name: "Nome" }));

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ sort: { id: "name", desc: false } }),
    );
    expect(firstColumn()[0]).toBe("Abajur de mesa");
  });

  it("filtrar reduz as linhas e volta à página 1", async () => {
    const onChange = vi.fn();
    render(
      <Harness
        state={{ page: 2, pageSize: 2, filters: {} }}
        pageSizeOptions={[2, 10]}
        filters={nameFilter}
        onChange={onChange}
      />,
    );

    await userEvent.type(screen.getByRole("textbox", { name: "Buscar por nome" }), "caderno");

    await waitFor(() => expect(firstColumn()).toEqual(["Caderno pautado", "Caderno espiral"]));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, filters: { name: "caderno" } }),
    );
  });

  it("mudar de página avisa a página nova", async () => {
    const onChange = vi.fn();
    render(
      <Harness
        state={{ page: 1, pageSize: 2, filters: {} }}
        pageSizeOptions={[2, 10]}
        onChange={onChange}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Próxima página" }));

    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    expect(firstColumn()).toEqual(["Cabide de madeira", "Caderno espiral"]);
  });

  it("página fora do intervalo volta à última página válida", () => {
    const onChange = vi.fn();
    render(
      <Harness
        state={{ page: 9, pageSize: 2, filters: {} }}
        pageSizeOptions={[2, 10]}
        onChange={onChange}
      />,
    );

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ page: 3 }));
    expect(firstColumn()).toEqual(["Bule de cerâmica"]);
  });
});

describe("DataTable no modo server", () => {
  it("o cabeçalho não ordena e a página vem do estado", async () => {
    const onChange = vi.fn();
    render(
      <Harness
        mode="server"
        total={50}
        state={{ page: 3, pageSize: 10, filters: {} }}
        onChange={onChange}
      />,
    );

    expect(screen.queryByRole("button", { name: "Vendidos" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("columnheader", { name: "Vendidos" }));

    expect(firstColumn()[0]).toBe("Caderno pautado");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Página 3" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});

describe("DataTable: seleção", () => {
  it("a ação em lote recebe os ids das linhas marcadas", async () => {
    const archive = vi.fn();
    render(
      <Harness
        selection={{
          bulkActions: (ids) => [
            { id: "archive", label: "Arquivar", onSelect: () => archive(ids) },
          ],
        }}
      />,
    );

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Abajur de mesa" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Bule de cerâmica" }));
    await userEvent.click(screen.getByRole("button", { name: "Arquivar" }));

    expect(archive).toHaveBeenCalledWith(["p2", "p5"]);
  });

  it("linha que sai da lista sai da seleção", async () => {
    /** Dono das linhas: arquivar tira as marcadas da lista, como após a mutação. */
    function ArchivingTable() {
      const [rows, setRows] = useState(products);
      return (
        <Harness
          rows={rows}
          selection={{
            bulkActions: (ids) => [
              {
                id: "archive",
                label: "Arquivar",
                onSelect: () => setRows((current) => current.filter((r) => !ids.includes(r.id))),
              },
            ],
          }}
        />
      );
    }
    render(<ArchivingTable />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Abajur de mesa" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Bule de cerâmica" }));
    await userEvent.click(screen.getByRole("button", { name: "Arquivar" }));

    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Cabide de madeira" }));
    expect(screen.getByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "1 selecionada",
    );
  });

  it("trocar de página no server limpa a seleção", async () => {
    const archive = vi.fn();
    render(
      <Harness
        mode="server"
        total={50}
        selection={{
          bulkActions: (ids) => [
            { id: "archive", label: "Arquivar", onSelect: () => archive(ids) },
          ],
        }}
      />,
    );

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Abajur de mesa" }));
    await userEvent.click(screen.getByRole("button", { name: "Próxima página" }));

    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
  });

  it("trocar a ordenação limpa a seleção", async () => {
    render(<Harness selection={{ bulkActions: () => [] }} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Abajur de mesa" }));
    await userEvent.click(screen.getByRole("button", { name: "Nome" }));

    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
  });

  it("a ação em lote pode limpar a seleção", async () => {
    render(
      <Harness
        selection={{
          bulkActions: (_ids, { clear }) => [
            { id: "review", label: "Marcar como revisados", onSelect: clear },
          ],
        }}
      />,
    );

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Abajur de mesa" }));
    await userEvent.click(screen.getByRole("button", { name: "Marcar como revisados" }));

    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
  });
});

describe("DataTable: estados", () => {
  it("sem linhas e sem filtro mostra o vazio", () => {
    render(<Harness rows={[]} emptyFiltered={{ title: "Nada com esses filtros" }} />);

    expect(screen.getByText("Nenhum produto ainda")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Limpar filtros" })).not.toBeInTheDocument();
  });

  it("vazio por filtro oferece limpar os filtros", async () => {
    const onChange = vi.fn();
    render(
      <Harness
        state={{ page: 2, pageSize: 10, filters: { name: "inexistente" } }}
        emptyFiltered={{ title: "Nada com esses filtros" }}
        onChange={onChange}
      />,
    );

    expect(screen.getByText("Nada com esses filtros")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));

    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, filters: {} }));
    expect(firstColumn()).toHaveLength(5);
  });
});

interface OrderRow {
  id: string;
  customer: string;
}

// 40 pedidos: com 10 por página são 4 páginas; com 25, duas.
const orders: OrderRow[] = Array.from({ length: 40 }, (_, index) => ({
  id: `o${index + 1}`,
  customer: `Cliente ${String(index + 1).padStart(2, "0")}`,
}));

const orderColumns: ColumnConfig<OrderRow>[] = [
  { id: "customer", header: "Cliente", type: "text", priority: 1 },
];

function OrdersHarness({
  start,
  onChange,
}: {
  start: TableState;
  onChange?: (state: TableState) => void;
}) {
  const [state, setState] = useState(start);
  return (
    <DataTable<OrderRow>
      mode="client"
      rows={orders}
      columns={orderColumns}
      getRowId={(row) => row.id}
      query={successQuery}
      empty={{ title: "Nenhum pedido ainda" }}
      state={state}
      onStateChange={(next) => {
        onChange?.(next);
        setState(next);
      }}
    />
  );
}

describe("DataTable: itens por página", () => {
  it("escolher 25 por página mostra 25 linhas, avisa o tamanho e volta à página 1", async () => {
    const onChange = vi.fn();
    render(<OrdersHarness start={{ page: 2, pageSize: 10, filters: {} }} onChange={onChange} />);
    expect(firstColumn()[0]).toBe("Cliente 11");

    await userEvent.click(screen.getByRole("combobox", { name: "Itens por página" }));
    await userEvent.click(await screen.findByRole("option", { name: "25" }));

    await waitFor(() => expect(firstColumn()).toHaveLength(25));
    expect(firstColumn()[0]).toBe("Cliente 01");
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, pageSize: 25 }));
  });

  it("um tamanho de página fora das opções lança erro com o tamanho e as opções", () => {
    // O React registra o erro de renderização no console; aqui ele é o esperado.
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<OrdersHarness start={{ page: 1, pageSize: 15, filters: {} }} />)).toThrow(
      /15.*10, 25, 50, 100/,
    );
  });

  it("o total aparece no topo e no rodapé", () => {
    render(<OrdersHarness start={{ page: 1, pageSize: 10, filters: {} }} />);

    expect(screen.getAllByText("1–10 de 40")).toHaveLength(2);
  });
});

describe("DataTable: carregamento", () => {
  interface InvoiceRow {
    id: string;
    customer: string;
    total: number;
    status: string;
  }

  const invoiceColumns: ColumnConfig<InvoiceRow>[] = [
    { id: "customer", header: "Cliente", type: "text", priority: 1, sortable: true },
    { id: "total", header: "Total", type: "number", format: "integer", priority: 2 },
    {
      id: "status",
      header: "Situação",
      type: "status",
      statuses: {
        paid: { ...statusPresets.success, label: "Paga" },
        open: { ...statusPresets.waiting, label: "Em aberto" },
      },
    },
  ];

  const invoices: InvoiceRow[] = [
    { id: "f1", customer: "Mercado Bom Preço", total: 320, status: "paid" },
    { id: "f2", customer: "Padaria Central", total: 85, status: "open" },
  ];

  function renderInvoices(rows: InvoiceRow[], query: DataTableProps<InvoiceRow>["query"]) {
    render(
      <DataTable<InvoiceRow>
        mode="client"
        rows={rows}
        columns={invoiceColumns}
        state={initialState}
        onStateChange={() => {}}
        getRowId={(row) => row.id}
        query={query}
        empty={{ title: "Nenhuma fatura ainda" }}
      />,
    );
  }

  it("a primeira carga mostra o cabeçalho real, com a ordenação, sobre linhas de esqueleto", () => {
    renderInvoices([], { status: "pending", error: null, isFetching: true, refetch: vi.fn() });

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    // A mesma tabela da carga pronta: o cabeçalho das colunas configuradas, com
    // o botão de ordenar. As linhas do esqueleto são decorativas.
    const table = screen.getByRole("table");
    const headers = within(table).getAllByRole("columnheader");
    expect(headers.map((header) => header.textContent)).toEqual(["Cliente", "Total", "Situação"]);
    expect(within(table).getByRole("button", { name: "Cliente" })).toBeInTheDocument();
    expect(within(table).queryAllByRole("cell")).toHaveLength(0);
  });

  it("recarregar com dado mantém as linhas e mostra a barra de progresso", () => {
    renderInvoices(invoices, {
      status: "success",
      error: null,
      isFetching: true,
      refetch: vi.fn(),
    });

    expect(screen.getByRole("cell", { name: "Mercado Bom Preço" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Padaria Central" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Atualizando" })).toBeInTheDocument();
  });

  it("sem recarga não há barra de progresso", () => {
    renderInvoices(invoices, successQuery);

    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});

describe("DataTable: classNames", () => {
  it("classNames.headerCell chega em cada columnheader e classNames.row em cada linha de dados", () => {
    render(
      <KitDefaults value={{ DataTable: { classNames: { row: "custom-row-defaults" } } }}>
        <Harness
          selection={{ bulkActions: () => [] }}
          classNames={{ headerCell: "custom-header-cell", row: "custom-row-instance" }}
        />
      </KitDefaults>,
    );

    const [head, body] = screen.getAllByRole("rowgroup");
    const headers = within(head).getAllByRole("columnheader");
    expect(headers).toHaveLength(3);
    for (const header of headers) expect(header).toHaveClass("custom-header-cell");
    const rows = within(body).getAllByRole("row");
    expect(rows).toHaveLength(products.length);
    for (const row of rows) expect(row).toHaveClass("custom-row-instance", "custom-row-defaults");
  });

  it("os filtros dentro da tabela seguem a chave TableFilters", () => {
    render(
      <KitDefaults value={{ TableFilters: { classNames: { field: "custom-filter-field" } } }}>
        <Harness filters={nameFilter} />
      </KitDefaults>,
    );

    const input = screen.getByRole("textbox", { name: "Buscar por nome" });
    expect(input.closest(".custom-filter-field")).not.toBeNull();
  });
});
