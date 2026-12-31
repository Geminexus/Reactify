import { useState } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";

import { DataTable, type DataTableSelection, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import type { DataTableFilterField } from "./data-table";
import { preloadTableParts } from "../../../test/preload-table-parts";
// Estático, e não `import()` no `beforeAll`: em processo frio e com a máquina
// carregada, transformar o módulo passava dos 10 s do hook.
import "../table-filters";

// Os filtros da tabela montam por `lazy`: com o módulo já carregado, o
// `findBy` não esbarra na primeira transformação dele. Os recursos opcionais
// (seleção, menus, paginação) também: pré-carregados, montam sem `fallback`.
beforeAll(preloadTableParts);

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

// Sem a pausa entre teclas e cliques: o arquivo prova a seleção, não o ritmo do usuário.
let user: UserEvent;
beforeEach(() => {
  user = userEvent.setup({ delay: null });
});

const check = (id: string) =>
  user.click(screen.getByRole("checkbox", { name: `Selecionar ${id}` }));

/** O radio da seleção única. */
const pick = (id: string) => user.click(screen.getByRole("radio", { name: `Selecionar ${id}` }));

// O "marcar a página": uma caixa só, no cabeçalho (na tabela e no cartão).
const pageBox = () => screen.getByRole("checkbox", { name: "Selecionar todas desta página" });
const archiveNow = () => user.click(screen.getByRole("button", { name: "Arquivar" }));

describe("DataTable: seleção persistente no modo cliente", () => {
  it("trocar de página mantém os ids marcados nas outras páginas", async () => {
    const archive = vi.fn();
    render(<ClientTable selection={archiveSelection(archive)} />);

    await check("p01");
    await check("p02");
    await user.click(screen.getByRole("button", { name: "Página 2" }));
    await check("p11");
    await user.click(screen.getByRole("button", { name: "Página 1" }));
    await archiveNow();

    expect(archive).toHaveBeenCalledWith(["p01", "p02", "p11"]);
  });

  it("ordenar mantém os ids marcados", async () => {
    const archive = vi.fn();
    render(<ClientTable selection={archiveSelection(archive)} />);

    await check("p01");
    await check("p02");
    // Segundo clique: de Z a A, `p01` e `p02` vão para a última página.
    await user.click(screen.getByRole("button", { name: "Pedido" }));
    await user.click(screen.getByRole("button", { name: "Pedido, crescente" }));
    await archiveNow();

    expect(archive).toHaveBeenCalledWith(["p01", "p02"]);
  });

  it("filtrar deixa só os que casam, e limpar o filtro não devolve os podados", async () => {
    const archive = vi.fn();
    render(<ClientTable selection={archiveSelection(archive)} />);

    await check("p01");
    await check("p02");
    await user.type(await screen.findByRole("textbox", { name: "Situação" }), "pago");
    await screen.findAllByText("1–10 de 13");
    await archiveNow();
    expect(archive).toHaveBeenLastCalledWith(["p01"]);

    await user.click(screen.getByRole("button", { name: "Remover filtro Situação" }));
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

  it("na primeira carga, sem linhas, a caixa da página fica desabilitada", () => {
    render(
      <DataTable<OrderRow>
        items={[]}
        columns={baseProps().columns}
        getItemId={(row) => row.id}
        loading
        selection={archiveSelection(vi.fn())}
      />,
    );

    expect(pageBox()).toHaveAttribute("aria-disabled", "true");
  });

  it("as caixas da seleção têm a forma do kit: raio com teto e traço no misto", async () => {
    render(<ClientTable selection={archiveSelection(vi.fn())} />);
    await check("p01");

    const shape = "rounded-[min(var(--radius-xs),25%)]";
    expect(pageBox()).toHaveAttribute("aria-checked", "mixed");
    expect(pageBox()).toHaveClass(shape, "data-indeterminate:bg-primary");
    for (const box of screen.getAllByRole("checkbox")) expect(box).toHaveClass(shape);
  });

  it("uma caixa só marca a página, na tabela e no cartão", async () => {
    const archive = vi.fn();
    render(<ClientTable selection={archiveSelection(archive)} />);

    // Montagem única: a caixa do cabeçalho é a mesma da barra do cartão.
    expect(screen.getAllByRole("checkbox", { name: "Selecionar todas desta página" })).toHaveLength(
      1,
    );
    await check("p01");
    expect(pageBox()).toHaveAttribute("aria-checked", "mixed");
    await user.click(pageBox());
    await archiveNow();

    expect(archive).toHaveBeenCalledWith([
      "p01",
      "p02",
      "p03",
      "p04",
      "p05",
      "p06",
      "p07",
      "p08",
      "p09",
      "p10",
    ]);
  });

  it("marcar a página 2 inteira soma às marcadas e mantém a da página 1", async () => {
    const archive = vi.fn();
    render(<ClientTable selection={archiveSelection(archive)} />);

    await check("p01");
    await user.click(screen.getByRole("button", { name: "Página 2" }));
    await user.click(pageBox());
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
    await user.click(screen.getByRole("button", { name: "Marcar como revisados" }));

    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
  });
});

describe("DataTable: seleção persistente no modo servidor", () => {
  it("trocar de página mantém os ids; trocar o filtro limpa", async () => {
    const archive = vi.fn();
    const onSelectedChange = vi.fn();
    render(<ServerTable selection={archiveSelection(archive, { onSelectedChange })} />);

    await check("p01");
    await user.click(screen.getByRole("button", { name: "Página 2" }));
    expect(screen.getByRole("checkbox", { name: "Selecionar p11" })).toBeInTheDocument();
    await archiveNow();
    expect(archive).toHaveBeenCalledWith(["p01"]);

    await user.type(await screen.findByRole("textbox", { name: "Situação" }), "pago");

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

  it("a faixa de lote fica enquanto a página nova carrega ou falha", async () => {
    // A página chega do backend: na troca, a query volta a carregar sem itens.
    const serverTable = (page: number, query: { status: "pending" | "error" | "success" }) => (
      <DataTable<OrderRow>
        {...baseProps()}
        mode="server"
        total={25}
        items={query.status === "success" ? orders.slice((page - 1) * 10, page * 10) : []}
        query={{ ...query, error: query.status === "error" ? new Error("falhou") : null }}
        state={{ ...firstPage, page }}
        onStateChange={() => {}}
        selection={archiveSelection(vi.fn())}
      />
    );
    const { rerender } = render(serverTable(1, { status: "success" }));
    await check("p01");
    await check("p02");

    rerender(serverTable(2, { status: "pending" }));
    expect(screen.getByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "2 selecionadas",
    );

    rerender(serverTable(2, { status: "error" }));
    expect(screen.getByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "2 selecionadas",
    );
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

describe("DataTable: seleção inicial, travada e dos filtrados", () => {
  it("defaultSelected começa marcado sem estado no app", async () => {
    const archive = vi.fn();
    render(
      <DataTable<OrderRow>
        {...baseProps()}
        selection={{ ...archiveSelection(archive), defaultSelected: ["p02"] }}
      />,
    );

    expect(screen.getByRole("checkbox", { name: "Selecionar p02" })).toBeChecked();
    await check("p03");
    await archiveNow();

    expect(archive).toHaveBeenCalledWith(["p02", "p03"]);
  });

  it("linha não selecionável tem a caixa desabilitada e o marcar página a ignora", async () => {
    const archive = vi.fn();
    render(
      <ClientTable
        selection={{
          ...archiveSelection(archive),
          isSelectable: (row) => (row as OrderRow).status !== "pago",
        }}
      />,
    );

    // A caixa do Base UI é um `span`: o desabilitado chega por `aria-disabled`.
    expect(screen.getByRole("checkbox", { name: "Selecionar p01" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(pageBox());
    await archiveNow();

    expect(archive).toHaveBeenCalledWith(["p02", "p04", "p06", "p08", "p10"]);
    expect(pageBox()).toBeChecked();
  });

  it("strategy filtered oferece marcar os N filtrados e marca todos", async () => {
    const archive = vi.fn();
    render(
      <DataTable<OrderRow>
        {...baseProps()}
        defaultState={{ filters: { status: "pendente" } }}
        selection={{
          ...archiveSelection(archive),
          strategy: "filtered",
          // Travado: fica fora do "Selecionar os N".
          isSelectable: (row) => (row as OrderRow).id !== "p24",
        }}
      />,
    );

    expect(screen.queryByRole("button", { name: /^Selecionar os/ })).not.toBeInTheDocument();
    await user.click(pageBox());
    // Pelo teclado: o botão some ao marcar, e o foco vai à contagem da faixa, não ao `body`.
    screen.getByRole("button", { name: "Selecionar os 11" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("11 selecionadas")).toHaveFocus();
    await archiveNow();

    expect(archive).toHaveBeenCalledWith(expect.arrayContaining(["p02", "p12", "p20", "p22"]));
    expect(archive.mock.calls[0][0]).toHaveLength(11);
    expect(screen.queryByRole("button", { name: /^Selecionar os/ })).not.toBeInTheDocument();
  });

  it("strategy filtered no servidor avisa e marca só a página", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const archive = vi.fn();
    render(<ServerTable selection={{ ...archiveSelection(archive), strategy: "filtered" }} />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining('strategy: "filtered"'));
    await user.click(pageBox());

    expect(screen.queryByRole("button", { name: /^Selecionar os/ })).not.toBeInTheDocument();
    await archiveNow();
    expect(archive.mock.calls[0][0]).toHaveLength(10);
    error.mockRestore();
  });
});
