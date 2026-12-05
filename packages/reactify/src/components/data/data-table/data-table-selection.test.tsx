import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable, type DataTableSelection, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import type { DataTableFilterField } from "./data-table";

interface OrderRow {
  id: string;
  status: string;
}

// 25 pedidos, `p01`…`p25`; os ímpares estão pagos e os pares, pendentes.
const orders: OrderRow[] = Array.from({ length: 25 }, (_, index) => ({
  id: `p${String(index + 1).padStart(2, "0")}`,
  status: index % 2 === 0 ? "pago" : "pendente",
}));

const columns: ColumnConfig<OrderRow>[] = [
  {
    id: "code",
    header: "Pedido",
    type: "text",
    accessor: (row) => row.id,
    priority: 1,
    sortable: true,
  },
  { id: "status", header: "Situação", type: "text" },
];

const statusFilter: DataTableFilterField<OrderRow>[] = [
  { type: "text", name: "status", label: "Situação" },
];

const successQuery = {
  status: "success" as const,
  error: null,
  isFetching: false,
  refetch: vi.fn(),
};

const firstPage: TableState = { page: 1, pageSize: 10, filters: {} };

/** As props comuns da tabela de pedidos; o teste completa modo, estado e seleção. */
function baseProps() {
  return {
    items: orders,
    columns,
    getItemId: (row: OrderRow) => row.id,
    query: successQuery,
    empty: { title: "Nenhum pedido ainda" },
    filterFields: statusFilter,
  };
}

/** Seleção múltipla com a ação "Arquivar", que entrega os ids ao espião. */
function archiveSelection(
  archive: (ids: string[]) => void,
  ids:
    | { selected: readonly string[]; onSelectedChange: (ids: string[]) => void }
    | { selected?: undefined; onSelectedChange?: (ids: string[]) => void } = {},
): DataTableSelection {
  return {
    ...ids,
    bulkActions: (selected) => [
      { id: "archive", label: "Arquivar", onSelect: () => archive(selected) },
    ],
  };
}

/** Contrato de tipo (só o `tsc` confere; não roda): `bulkActions` é do modo múltiplo. */
export function selectionTypeContract(): DataTableSelection[] {
  return [
    // @ts-expect-error o modo único não tem barra de lote
    { mode: "single", bulkActions: () => [] },
    // @ts-expect-error o modo múltiplo exige `bulkActions`
    { mode: "multiple" },
  ];
}

/** Dono do estado no modo cliente, como a tela do app faria. */
function ClientTable({ selection }: { selection: DataTableSelection }) {
  const [state, setState] = useState(firstPage);
  return (
    <DataTable<OrderRow>
      {...baseProps()}
      mode="client"
      state={state}
      onStateChange={setState}
      selection={selection}
    />
  );
}

/** Dono do estado no modo servidor: a página chega já recortada, como do backend. */
function ServerTable({ selection }: { selection: DataTableSelection }) {
  const [state, setState] = useState(firstPage);
  const start = (state.page - 1) * state.pageSize;
  return (
    <DataTable<OrderRow>
      {...baseProps()}
      mode="server"
      total={25}
      items={orders.slice(start, start + state.pageSize)}
      state={state}
      onStateChange={setState}
      selection={selection}
    />
  );
}

const check = (id: string) =>
  userEvent.click(screen.getByRole("checkbox", { name: `Selecionar ${id}` }));

/** O radio da seleção única. */
const pick = (id: string) =>
  userEvent.click(screen.getByRole("radio", { name: `Selecionar ${id}` }));

const archiveNow = () => userEvent.click(screen.getByRole("button", { name: "Arquivar" }));

describe("DataTable: seleção persistente no modo cliente", () => {
  it("trocar de página mantém os ids marcados nas outras páginas", async () => {
    const archive = vi.fn();
    render(<ClientTable selection={archiveSelection(archive)} />);

    await check("p01");
    await check("p02");
    await userEvent.click(screen.getByRole("button", { name: "Página 2" }));
    await check("p11");
    await userEvent.click(screen.getByRole("button", { name: "Página 1" }));
    await archiveNow();

    expect(archive).toHaveBeenCalledWith(["p01", "p02", "p11"]);
  });

  it("ordenar mantém os ids marcados", async () => {
    const archive = vi.fn();
    render(<ClientTable selection={archiveSelection(archive)} />);

    await check("p01");
    await check("p02");
    // Segundo clique: de Z a A, `p01` e `p02` vão para a última página.
    await userEvent.click(screen.getByRole("button", { name: "Pedido" }));
    await userEvent.click(screen.getByRole("button", { name: "Pedido" }));
    await archiveNow();

    expect(archive).toHaveBeenCalledWith(["p01", "p02"]);
  });

  it("filtrar deixa só os que casam, e limpar o filtro não devolve os podados", async () => {
    const archive = vi.fn();
    render(<ClientTable selection={archiveSelection(archive)} />);

    await check("p01");
    await check("p02");
    await userEvent.type(screen.getByRole("textbox", { name: "Situação" }), "pago");
    await screen.findAllByText("1–10 de 13");
    await archiveNow();
    expect(archive).toHaveBeenLastCalledWith(["p01"]);

    await userEvent.click(screen.getByRole("button", { name: "Remover filtro Situação" }));
    await screen.findAllByText("1–10 de 25");
    await archiveNow();
    expect(archive).toHaveBeenLastCalledWith(["p01"]);
  });

  it("filtro trocado por fora: a ação recebe só os que casam", async () => {
    const archive = vi.fn();
    const selection = archiveSelection(archive);
    const { rerender } = render(
      <DataTable<OrderRow>
        {...baseProps()}
        mode="client"
        state={firstPage}
        onStateChange={() => {}}
        selection={selection}
      />,
    );

    await check("p01");
    await check("p02");
    rerender(
      <DataTable<OrderRow>
        {...baseProps()}
        mode="client"
        state={{ ...firstPage, filters: { status: "pago" } }}
        onStateChange={() => {}}
        selection={selection}
      />,
    );
    await archiveNow();

    expect(archive).toHaveBeenCalledWith(["p01"]);
  });

  it("marcar a página 2 inteira soma às marcadas e mantém a da página 1", async () => {
    const archive = vi.fn();
    render(<ClientTable selection={archiveSelection(archive)} />);

    await check("p01");
    await userEvent.click(screen.getByRole("button", { name: "Página 2" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar todas desta página" }));
    await archiveNow();

    expect(archive).toHaveBeenCalledWith([
      "p01",
      "p11",
      "p12",
      "p13",
      "p14",
      "p15",
      "p16",
      "p17",
      "p18",
      "p19",
      "p20",
    ]);
  });

  it("a ação em lote pode limpar a seleção", async () => {
    render(
      <ClientTable
        selection={{
          bulkActions: (_ids, { clear }) => [
            { id: "review", label: "Marcar como revisados", onSelect: clear },
          ],
        }}
      />,
    );

    await check("p01");
    await userEvent.click(screen.getByRole("button", { name: "Marcar como revisados" }));

    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
  });
});

describe("DataTable: seleção persistente no modo servidor", () => {
  it("trocar de página mantém os ids; trocar o filtro limpa", async () => {
    const archive = vi.fn();
    const onSelectedChange = vi.fn();
    render(<ServerTable selection={archiveSelection(archive, { onSelectedChange })} />);

    await check("p01");
    await userEvent.click(screen.getByRole("button", { name: "Página 2" }));
    expect(screen.getByRole("checkbox", { name: "Selecionar p11" })).toBeInTheDocument();
    await archiveNow();
    expect(archive).toHaveBeenCalledWith(["p01"]);

    await userEvent.type(screen.getByRole("textbox", { name: "Situação" }), "pago");

    await vi.waitFor(() => expect(onSelectedChange).toHaveBeenLastCalledWith([]));
    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
  });

  it("filtro trocado por fora (URL, voltar) também limpa a seleção", async () => {
    const archive = vi.fn();
    const onSelectedChange = vi.fn();
    const selection = archiveSelection(archive, { onSelectedChange });
    const serverTable = (state: TableState) => (
      <DataTable<OrderRow>
        {...baseProps()}
        mode="server"
        total={25}
        items={orders.slice(0, 10)}
        state={state}
        onStateChange={() => {}}
        selection={selection}
      />
    );
    const { rerender } = render(serverTable(firstPage));

    await check("p01");
    rerender(serverTable({ ...firstPage, filters: { status: "pago" } }));

    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
    await vi.waitFor(() => expect(onSelectedChange).toHaveBeenLastCalledWith([]));

    await check("p03");
    await archiveNow();
    expect(archive).toHaveBeenCalledWith(["p03"]);
  });

  it("os mesmos filtros em outra ordem de chaves não limpam a seleção", async () => {
    const onSelectedChange = vi.fn();
    const selection = archiveSelection(vi.fn(), { onSelectedChange });
    const serverTable = (filters: Record<string, unknown>) => (
      <DataTable<OrderRow>
        {...baseProps()}
        mode="server"
        total={25}
        items={orders.slice(0, 10)}
        state={{ ...firstPage, filters }}
        onStateChange={() => {}}
        selection={selection}
      />
    );
    const { rerender } = render(serverTable({ status: "pago", customer: "Ana" }));
    await check("p01");

    rerender(serverTable({ customer: "Ana", status: "pago" }));

    expect(screen.getByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "1 selecionada",
    );
    expect(onSelectedChange).not.toHaveBeenCalledWith([]);
  });

  it("controlada: filtro trocado por fora pede ao app a seleção vazia", async () => {
    const onSelectedChange = vi.fn();
    /** O app dono da seleção; os filtros chegam de fora (a URL). */
    function ControlledServer({ filters }: { filters: Record<string, unknown> }) {
      const [selected, setSelected] = useState<readonly string[]>(["p01"]);
      return (
        <DataTable<OrderRow>
          {...baseProps()}
          mode="server"
          total={25}
          items={orders.slice(0, 10)}
          state={{ ...firstPage, filters }}
          onStateChange={() => {}}
          selection={archiveSelection(vi.fn(), {
            selected,
            onSelectedChange: (ids) => {
              onSelectedChange(ids);
              setSelected(ids);
            },
          })}
        />
      );
    }
    const { rerender } = render(<ControlledServer filters={{}} />);
    expect(screen.getByRole("region", { name: "Ações em lote" })).toBeInTheDocument();

    rerender(<ControlledServer filters={{ status: "pago" }} />);

    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
  });
});

describe("DataTable: seleção única", () => {
  it("marcar outra troca a marcada pelo radio, e marcar a mesma de novo desmarca", async () => {
    const onSelectedChange = vi.fn();
    render(<ClientTable selection={{ mode: "single", onSelectedChange }} />);

    expect(
      screen.queryByRole("checkbox", { name: "Selecionar todas desta página" }),
    ).not.toBeInTheDocument();

    await pick("p01");
    await pick("p02");
    expect(onSelectedChange).toHaveBeenLastCalledWith(["p02"]);
    expect(screen.getByRole("radio", { name: "Selecionar p01" })).not.toBeChecked();

    await pick("p02");
    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByRole("radio", { name: "Selecionar p02" })).not.toBeChecked();
  });
});

describe("DataTable: seleção controlada", () => {
  it("só avisa os próximos ids; sem o app atualizar, nada muda na tela", async () => {
    const onSelectedChange = vi.fn();
    render(
      <ClientTable
        selection={archiveSelection(vi.fn(), { selected: ["p03"], onSelectedChange })}
      />,
    );

    expect(screen.getByRole("checkbox", { name: "Selecionar p03" })).toBeChecked();

    await check("p04");

    expect(onSelectedChange).toHaveBeenCalledWith(["p03", "p04"]);
    expect(screen.getByRole("checkbox", { name: "Selecionar p04" })).not.toBeChecked();
  });

  it("seleção única controlada com mais de um id falha com erro claro", () => {
    // O React registra o erro no console antes de repassá-lo; o teste só quer o throw.
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() =>
      render(
        <ClientTable
          selection={{ mode: "single", selected: ["p01", "p02"], onSelectedChange: vi.fn() }}
        />,
      ),
    ).toThrow(/seleção única.*2 ids/i);

    vi.mocked(console.error).mockRestore();
  });
});
