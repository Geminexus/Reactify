import { useState } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable, type DataTableProps, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import type { DataTableFilterField } from "./data-table";
import { KitDefaults } from "../../../lib/kit-defaults";
import { preloadTableParts } from "../../../test/preload-table-parts";
// Estático, e não `import()` no `beforeAll`: em processo frio e com a máquina
// carregada, transformar o módulo passava dos 10 s do hook.
import "../table-filters";

// Os filtros da tabela montam por `lazy`: com o módulo já carregado, o
// `findBy` não esbarra na primeira transformação dele. Os recursos opcionais
// (seleção, menus, paginação) também: pré-carregados, montam sem `fallback`.
beforeAll(preloadTableParts);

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

const nameFilter: DataTableFilterField<ProductRow>[] = [
  { type: "text", name: "name", label: "Buscar por nome" },
];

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
    items: products,
    columns,
    getItemId: (row: ProductRow) => row.id,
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

interface OrderItem {
  id: number;
  customer: string;
}

// 23 pedidos: com 10 por página, três páginas (a última com 3).
const orderItems: OrderItem[] = Array.from({ length: 23 }, (_, index) => ({
  id: index + 1,
  customer: `Cliente ${String(index + 1).padStart(2, "0")}`,
}));

const orderItemColumns: ColumnConfig<OrderItem>[] = [
  { id: "customer", header: "Cliente", type: "text", priority: 1, sortable: true },
];

describe("DataTable: contrato local", () => {
  it("só com items e columns pagina e mostra o vazio padrão", async () => {
    const error = vi.spyOn(console, "error");
    const { unmount } = render(<DataTable items={orderItems} columns={orderItemColumns} />);

    expect(screen.getByText("1–10 de 23")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(screen.getByText("11–20 de 23")).toBeInTheDocument();
    expect(firstColumn()[0]).toBe("Cliente 11");
    unmount();

    render(<DataTable items={[]} columns={orderItemColumns} />);
    expect(screen.getByText("Nenhum item")).toBeInTheDocument();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();

    interface Sku {
      sku: string;
    }
    // @ts-expect-error getItemId é obrigatório quando o item não tem id
    void (<DataTable<Sku> items={[]} columns={[]} />);
  });

  it("defaultState começa ordenado e com 25 por página e avisa a troca", async () => {
    const many = Array.from({ length: 30 }, (_, index) => ({
      id: index + 1,
      customer: `Cliente ${String(index + 1).padStart(2, "0")}`,
    }));
    const onStateChange = vi.fn();
    render(
      <DataTable
        items={many}
        columns={orderItemColumns}
        defaultState={{ sort: { id: "customer", desc: true }, pageSize: 25 }}
        onStateChange={onStateChange}
      />,
    );

    expect(firstColumn()).toHaveLength(25);
    expect(firstColumn()[0]).toBe("Cliente 30");
    await userEvent.click(screen.getByRole("button", { name: "Próxima página" }));

    expect(firstColumn()).toEqual([
      "Cliente 05",
      "Cliente 04",
      "Cliente 03",
      "Cliente 02",
      "Cliente 01",
    ]);
    expect(onStateChange).toHaveBeenLastCalledWith({
      page: 2,
      pageSize: 25,
      sort: { id: "customer", desc: true },
      filters: {},
    });
  });

  it("state controlado que não aceita a troca mantém a página", async () => {
    const onStateChange = vi.fn();
    render(
      <DataTable
        items={orderItems}
        columns={orderItemColumns}
        state={{ page: 1, pageSize: 10, filters: {} }}
        onStateChange={onStateChange}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Próxima página" }));

    expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    expect(screen.getByText("1–10 de 23")).toBeInTheDocument();
    expect(firstColumn()[0]).toBe("Cliente 01");
  });

  it("loading sem itens mostra o esqueleto; com itens, a barra", () => {
    const { rerender } = render(<DataTable items={[]} columns={orderItemColumns} loading />);

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(screen.queryByText("Nenhum item")).not.toBeInTheDocument();

    rerender(<DataTable items={orderItems} columns={orderItemColumns} loading />);

    expect(screen.getByRole("cell", { name: "Cliente 01" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Atualizando" })).toBeInTheDocument();
  });

  it("com loading e sem itens, a página 3 do estado fica 3", () => {
    const many = Array.from({ length: 30 }, (_, index) => ({
      id: index + 1,
      customer: `Cliente ${String(index + 1).padStart(2, "0")}`,
    }));
    const onStateChange = vi.fn();
    const { rerender } = render(
      <DataTable
        items={[]}
        columns={orderItemColumns}
        loading
        defaultState={{ page: 3 }}
        onStateChange={onStateChange}
      />,
    );

    rerender(
      <DataTable
        items={many}
        columns={orderItemColumns}
        defaultState={{ page: 3 }}
        onStateChange={onStateChange}
      />,
    );

    expect(onStateChange).not.toHaveBeenCalled();
    expect(screen.getByText("21–30 de 30")).toBeInTheDocument();
  });

  it("item sem id avisa uma vez como passar getItemId", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    // Uso sem tipo (JS, ou dado de API sem tipo): o item não tem `id` e o `getItemId` falta.
    const untyped = {
      items: [{ sku: "CAD-01" }, { sku: "CAD-02" }],
      columns: [{ id: "sku", header: "SKU", type: "text" }],
    } as unknown as DataTableProps<{ id: string }>;
    render(<DataTable {...untyped} />);

    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("getItemId"));
    expect(screen.getByRole("cell", { name: "CAD-02" })).toBeInTheDocument();
    error.mockRestore();
  });

  it("filtro sem coluna é ignorado no modo cliente e avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <DataTable
        items={orderItems}
        columns={orderItemColumns}
        defaultState={{ filters: { period: "30d" } }}
      />,
    );

    expect(screen.getByText("1–10 de 23")).toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("ignorado: period"));
    error.mockRestore();
  });

  it("state sem onStateChange avisa como corrigir", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <DataTable
        items={orderItems}
        columns={orderItemColumns}
        state={{ page: 1, pageSize: 10, filters: {} }}
      />,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining("onStateChange"));
    expect(error).toHaveBeenCalledWith(expect.stringContaining("defaultState"));
    error.mockRestore();
  });

  it("errorMessage e os padrões do KitDefaults chegam à tabela", () => {
    const defaults = {
      DataTable: {
        pageSizeOptions: [5, 20],
        empty: { title: "Sem pedidos" },
        errorMessage: "Não deu para carregar os pedidos",
      },
    };
    const { unmount } = render(
      <KitDefaults value={defaults}>
        <DataTable items={orderItems} columns={orderItemColumns} />
        <DataTable items={[]} columns={orderItemColumns} />
      </KitDefaults>,
    );

    expect(screen.getByText("1–5 de 23")).toBeInTheDocument();
    expect(screen.getByText("Sem pedidos")).toBeInTheDocument();
    unmount();

    render(
      <KitDefaults value={defaults}>
        <DataTable items={[]} columns={orderItemColumns} query={{ status: "error" }} />
        <DataTable
          items={[]}
          columns={orderItemColumns}
          query={{ status: "error" }}
          errorMessage="Os pedidos não carregaram"
        />
      </KitDefaults>,
    );

    expect(screen.getByText("Não deu para carregar os pedidos")).toBeInTheDocument();
    expect(screen.getByText("Os pedidos não carregaram")).toBeInTheDocument();
  });
});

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

    // A ordem atual vai no nome do botão: no cartão, o `aria-sort` do `th` não vale.
    await userEvent.click(screen.getByRole("button", { name: "Vendidos, decrescente" }));
    expect(firstColumn()[0]).toBe("Cabide de madeira");
    expect(screen.getByRole("button", { name: "Vendidos, crescente" })).toBeInTheDocument();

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

    await userEvent.click(screen.getByRole("button", { name: "Nome, decrescente" }));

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
        filterFields={nameFilter}
        onChange={onChange}
      />,
    );

    await userEvent.type(
      await screen.findByRole("textbox", { name: "Buscar por nome" }),
      "caderno",
    );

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
  it("sem sortable, o cabeçalho não ordena e a página vem do estado", async () => {
    const onChange = vi.fn();
    render(
      <Harness
        mode="server"
        // No servidor, coluna só ordena com `sortable: true`.
        columns={columns.map(({ sortable: _sortable, ...column }) => column)}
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
  it("no modo cliente, linha que sai da lista sai da seleção", async () => {
    /** Dono das linhas: arquivar tira as marcadas da lista, como após a mutação. */
    function ArchivingTable() {
      const [rows, setRows] = useState(products);
      return (
        <Harness
          items={rows}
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
});

describe("DataTable: estados", () => {
  it("sem linhas e sem filtro mostra o vazio", () => {
    render(<Harness items={[]} emptyFiltered={{ title: "Nada com esses filtros" }} />);

    expect(screen.getByText("Nenhum produto ainda")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Limpar filtros" })).not.toBeInTheDocument();
  });

  it("sem itens a mostrar (vazio ou erro), não há cabeçalho nem barra do cartão", () => {
    const { unmount } = render(<DataTable items={[]} columns={orderItemColumns} />);
    expect(screen.queryAllByRole("columnheader")).toHaveLength(0);
    unmount();

    render(<DataTable items={[]} columns={orderItemColumns} query={{ status: "error" }} />);
    expect(screen.queryAllByRole("columnheader")).toHaveLength(0);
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
  slots,
  selection,
  classNames,
}: {
  classNames?: DataTableProps<OrderRow>["classNames"];
  start: TableState;
  onChange?: (state: TableState) => void;
  slots?: DataTableProps<OrderRow>["slots"];
  selection?: DataTableProps<OrderRow>["selection"];
}) {
  const [state, setState] = useState(start);
  return (
    <DataTable<OrderRow>
      mode="client"
      items={orders}
      columns={orderColumns}
      getItemId={(row) => row.id}
      query={successQuery}
      empty={{ title: "Nenhum pedido ainda" }}
      slots={slots}
      classNames={classNames}
      selection={selection}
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

  it("o topo mostra o total e o rodapé, o intervalo", () => {
    render(<OrdersHarness start={{ page: 1, pageSize: 10, filters: {} }} />);

    expect(screen.getByText("40 itens")).toBeInTheDocument();
    expect(screen.getAllByText("1–10 de 40")).toHaveLength(1);
  });

  it("o topo conta os filtros aplicados", () => {
    render(
      <Harness
        mode="server"
        total={7}
        state={{ page: 1, pageSize: 10, filters: { name: "ca", sold: "12", other: "" } }}
      />,
    );

    expect(screen.getByText("7 itens · 2 filtros")).toBeInTheDocument();
  });

  it("slots.summary em função recebe as variáveis da página e da seleção", () => {
    const summary = vi.fn(() => "40 pedidos");
    render(
      <OrdersHarness
        start={{ page: 2, pageSize: 10, filters: {} }}
        selection={{
          mode: "single",
          selected: ["o11"],
          onSelectedChange: vi.fn(),
        }}
        slots={{ summary }}
      />,
    );

    expect(screen.getByText("40 pedidos")).toBeInTheDocument();
    expect(screen.queryByText("40 itens")).not.toBeInTheDocument();
    expect(summary).toHaveBeenCalledWith(
      { from: 11, to: 20, total: 40, page: 2, pageCount: 4, selected: 1, filters: 0 },
      expect.any(Function),
    );
  });

  it("slots.summary nulo, sem mais nada na faixa, não monta a faixa do topo", () => {
    const { container } = render(
      <OrdersHarness
        start={{ page: 1, pageSize: 10, filters: {} }}
        slots={{ summary: null }}
        classNames={{ summary: "faixa-topo" }}
      />,
    );

    expect(screen.queryByText("40 itens")).not.toBeInTheDocument();
    expect(container.querySelector(".faixa-topo")).toBeNull();
  });

  it("slots.pageInfo como nó troca o intervalo do rodapé", () => {
    render(
      <OrdersHarness
        start={{ page: 1, pageSize: 10, filters: {} }}
        slots={{ pageInfo: "Mostrando 10 pedidos" }}
      />,
    );

    expect(screen.getByText("Mostrando 10 pedidos")).toBeInTheDocument();
    expect(screen.queryByText("1–10 de 40")).not.toBeInTheDocument();
  });
});

const announced = () => document.querySelector('[data-kit-announcer="polite"]')?.textContent ?? "";

afterEach(() => {
  document.querySelectorAll("[data-kit-announcer]").forEach((region) => region.remove());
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
        paid: { label: "Paga", color: "success" },
        open: { label: "Em aberto", color: "warning" },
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
        items={rows}
        columns={invoiceColumns}
        state={initialState}
        onStateChange={() => {}}
        getItemId={(row) => row.id}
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

  it("a coluna de status mostra o rótulo de cada valor do mapa", () => {
    renderInvoices(invoices, successQuery);

    expect(screen.getByText("Paga")).toBeInTheDocument();
    expect(screen.getByText("Em aberto")).toBeInTheDocument();
  });

  it("status fora do mapa da coluna falha explícito", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      renderInvoices(
        [{ id: "f3", customer: "Loja Norte", total: 10, status: "lost" }],
        successQuery,
      ),
    ).toThrow('fora do mapa da coluna "status"');
    quiet.mockRestore();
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

  describe("anúncio de Atualizando", () => {
    const table = (isFetching: boolean) => (
      <DataTable<InvoiceRow>
        mode="client"
        items={invoices}
        columns={invoiceColumns}
        state={initialState}
        onStateChange={() => {}}
        getItemId={(row) => row.id}
        query={{ status: "success", error: null, isFetching, refetch: vi.fn() }}
      />
    );
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("recarga de 300 ms não anuncia", () => {
      const { rerender } = render(table(false));
      rerender(table(true));
      act(() => void vi.advanceTimersByTime(300));
      rerender(table(false));
      act(() => void vi.advanceTimersByTime(1000));
      expect(announced()).toBe("");
    });

    it("recarga de 500 ms anuncia uma vez pela região única do kit", () => {
      const { rerender } = render(table(false));
      expect(announced()).toBe("");
      rerender(table(true));
      act(() => void vi.advanceTimersByTime(500));
      expect(announced()).toBe("Atualizando");
      expect(document.querySelectorAll('[data-kit-announcer="polite"] > div')).toHaveLength(1);
    });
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

  it("os filtros dentro da tabela seguem a chave TableFilters", async () => {
    render(
      <KitDefaults value={{ TableFilters: { classNames: { field: "custom-filter-field" } } }}>
        <Harness filterFields={nameFilter} />
      </KitDefaults>,
    );

    const input = await screen.findByRole("textbox", { name: "Buscar por nome" });
    expect(input.closest(".custom-filter-field")).not.toBeNull();
  });
});

describe("DataTable: densidade da subárvore", () => {
  function bodyCell() {
    const [, body] = screen.getAllByRole("rowgroup");
    return within(body).getAllByRole("cell")[0];
  }

  it("sem density, a célula lê a variável da subárvore (data-density do ancestral)", () => {
    render(
      <div data-density="compact">
        <Harness />
      </div>,
    );

    expect(bodyCell()).toHaveClass("py-(--density-cell-padding-y)");
  });

  it("com density, a célula lê a variável da densidade pedida", () => {
    render(
      <div data-density="compact">
        <Harness density="comfortable" />
      </div>,
    );

    const cell = bodyCell();
    expect(cell).toHaveClass("py-(--density-comfortable-cell-padding-y)");
    expect(cell).not.toHaveClass("py-(--density-cell-padding-y)");
  });
});
