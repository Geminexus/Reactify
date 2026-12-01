import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable, type DataTableProps, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import type { FilterFieldConfig } from "../table-filters";

interface AgentRow {
  id: string;
  name: string;
  runs: number;
}

const agents: AgentRow[] = [
  { id: "a1", name: "Revisor de contratos", runs: 12 },
  { id: "a2", name: "Atendimento", runs: 40 },
  { id: "a3", name: "Curador de notícias", runs: 3 },
  { id: "a4", name: "Revisor de código", runs: 7 },
  { id: "a5", name: "Bot de faturas", runs: 21 },
];

const columns: ColumnConfig<AgentRow>[] = [
  { id: "name", header: "Nome", type: "text", accessor: (row) => row.name, sortable: true },
  { id: "runs", header: "Execuções", type: "number", format: "integer", sortable: true },
];

const nameFilter: FilterFieldConfig[] = [{ type: "text", name: "name", label: "Buscar por nome" }];

const successQuery = {
  status: "success" as const,
  error: null,
  isFetching: false,
  refetch: vi.fn(),
};

const initialState: TableState = { page: 1, pageSize: 10, filters: {} };

type HarnessProps = Partial<DataTableProps<AgentRow>> & { onChange?: (s: TableState) => void };

/** Dono do estado, como a tela faria com `useTableSearch`. */
function Harness({ onChange, state: start = initialState, ...props }: HarnessProps) {
  const [state, setState] = useState(start);
  // O teste escolhe o modo e o `total` por props; o cast junta os padrões à união.
  const tableProps = {
    mode: "client",
    rows: agents,
    columns,
    getRowId: (row: AgentRow) => row.id,
    query: successQuery,
    empty: { title: "Nenhum agente ainda" },
    ...props,
    state,
    onStateChange: (next: TableState) => {
      onChange?.(next);
      setState(next);
    },
  } as DataTableProps<AgentRow>;
  return <DataTable<AgentRow> {...tableProps} />;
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
    await userEvent.click(screen.getByRole("button", { name: "Execuções" }));
    expect(firstColumn()).toEqual([
      "Atendimento",
      "Bot de faturas",
      "Revisor de contratos",
      "Revisor de código",
      "Curador de notícias",
    ]);

    await userEvent.click(screen.getByRole("button", { name: "Execuções" }));
    expect(firstColumn()[0]).toBe("Curador de notícias");

    await userEvent.click(screen.getByRole("button", { name: "Nome" }));
    expect(firstColumn()[0]).toBe("Atendimento");
    expect(firstColumn()[4]).toBe("Revisor de contratos");
  });

  it("coluna de texto com ordem padrão decrescente inverte no clique, sem perder a ordem", async () => {
    const onChange = vi.fn();
    render(
      <Harness state={{ ...initialState, sort: { id: "name", desc: true } }} onChange={onChange} />,
    );
    expect(firstColumn()[0]).toBe("Revisor de contratos");

    await userEvent.click(screen.getByRole("button", { name: "Nome" }));

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ sort: { id: "name", desc: false } }),
    );
    expect(firstColumn()[0]).toBe("Atendimento");
  });

  it("filtrar reduz as linhas e volta à página 1", async () => {
    const onChange = vi.fn();
    render(
      <Harness
        state={{ page: 2, pageSize: 2, filters: {} }}
        filters={nameFilter}
        onChange={onChange}
      />,
    );

    await userEvent.type(screen.getByRole("textbox", { name: "Buscar por nome" }), "revisor");

    await waitFor(() =>
      expect(firstColumn()).toEqual(["Revisor de contratos", "Revisor de código"]),
    );
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, filters: { name: "revisor" } }),
    );
  });

  it("mudar de página avisa a página nova", async () => {
    const onChange = vi.fn();
    render(<Harness state={{ page: 1, pageSize: 2, filters: {} }} onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "Próxima página" }));

    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    expect(firstColumn()).toEqual(["Curador de notícias", "Revisor de código"]);
  });

  it("página fora do intervalo volta à última página válida", () => {
    const onChange = vi.fn();
    render(<Harness state={{ page: 9, pageSize: 2, filters: {} }} onChange={onChange} />);

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ page: 3 }));
    expect(firstColumn()).toEqual(["Bot de faturas"]);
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

    expect(screen.queryByRole("button", { name: "Execuções" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("columnheader", { name: "Execuções" }));

    expect(firstColumn()[0]).toBe("Revisor de contratos");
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

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Atendimento" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Bot de faturas" }));
    await userEvent.click(screen.getByRole("button", { name: "Arquivar" }));

    expect(archive).toHaveBeenCalledWith(["a2", "a5"]);
  });

  it("linha que sai da lista sai da seleção", async () => {
    /** Dono das linhas: arquivar tira as marcadas da lista, como após a mutação. */
    function ArchivingTable() {
      const [rows, setRows] = useState(agents);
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

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Atendimento" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Bot de faturas" }));
    await userEvent.click(screen.getByRole("button", { name: "Arquivar" }));

    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Curador de notícias" }));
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

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Atendimento" }));
    await userEvent.click(screen.getByRole("button", { name: "Próxima página" }));

    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
  });

  it("trocar a ordenação limpa a seleção", async () => {
    render(<Harness selection={{ bulkActions: () => [] }} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Atendimento" }));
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

    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Atendimento" }));
    await userEvent.click(screen.getByRole("button", { name: "Marcar como revisados" }));

    expect(screen.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument();
  });
});

describe("DataTable: estados", () => {
  it("sem linhas e sem filtro mostra o vazio", () => {
    render(<Harness rows={[]} emptyFiltered={{ title: "Nada com esses filtros" }} />);

    expect(screen.getByText("Nenhum agente ainda")).toBeInTheDocument();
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
