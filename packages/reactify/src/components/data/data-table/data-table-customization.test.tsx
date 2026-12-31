import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable } from "./data-table";
import { KitDefaults } from "../../../lib/kit-defaults";
import type { ColumnConfig } from "./columns";
import { preloadTableParts } from "../../../test/preload-table-parts";
// Estático, e não `import()` no `beforeAll`: em processo frio e com a máquina
// carregada, transformar o módulo passava dos 10 s do hook.
import "../table-filters";

// Os filtros da tabela montam por `lazy`: com o módulo já carregado, o
// `findBy` não esbarra na primeira transformação dele. Os recursos opcionais
// (seleção, menus, paginação) também: pré-carregados, montam sem `fallback`.
beforeAll(preloadTableParts);

interface Invoice {
  id: string;
  customer: string;
  amount: number;
  overdue: boolean;
}

const invoices: Invoice[] = [
  { id: "f1", customer: "Padaria Central", amount: 120, overdue: true },
  { id: "f2", customer: "Livraria do Bairro", amount: 80, overdue: false },
];

const columns: ColumnConfig<Invoice>[] = [
  {
    id: "customer",
    header: "Cliente",
    priority: 1,
    sortable: true,
    headerClassName: "custom-header",
    cellClassName: (invoice) => (invoice.overdue ? "custom-overdue" : undefined),
  },
  {
    id: "amount",
    header: (
      <>
        Valor <span>novo</span>
      </>
    ),
    textValue: "Valor",
    type: "number",
    priority: 2,
    sortable: true,
    headerClassName: "custom-amount-header",
    hint: "Valor com impostos",
  },
];

function bodyRows() {
  const [, body] = screen.getAllByRole("rowgroup");
  return within(body).getAllByRole("row");
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("DataTable: estilo e conteúdo por coluna", () => {
  it("headerClassName vai ao th; o rótulo do cartão é o texto da coluna na célula", () => {
    render(<DataTable items={invoices} columns={columns} />);

    const [head] = screen.getAllByRole("rowgroup");
    const [customerHeader, amountHeader] = within(head).getAllByRole("columnheader");
    expect(customerHeader).toHaveClass("custom-header");
    expect(amountHeader).toHaveClass("custom-amount-header");
    // O rótulo do cartão (prioridade 2) não é nó: é o `textValue` no `data-label`
    // da célula, desenhado pelo `::before` (estilo pelo `cellClassName`).
    const [first, second] = bodyRows();
    const [customerCell, amountCell] = within(first).getAllByRole("cell");
    expect(amountCell).toHaveAttribute("data-label", "Valor");
    expect(customerCell).not.toHaveAttribute("data-label");
    expect(within(first).getAllByRole("cell")[0]).toHaveClass("custom-overdue");
    expect(within(second).getAllByRole("cell")[0]).not.toHaveClass("custom-overdue");
  });

  it("header em nó: o nome do botão de ordenar é o textValue, sem o selo", async () => {
    render(<DataTable items={invoices} columns={columns} />);

    const sort = screen.getByRole("button", { name: "Valor" });
    await userEvent.click(sort);
    const [head] = screen.getAllByRole("rowgroup");
    // Número ordena do maior para o menor no primeiro clique.
    expect(within(head).getAllByRole("columnheader")[1]).toHaveAttribute("aria-sort", "descending");
  });

  it("header em nó sem textValue avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const iconOnly: ColumnConfig<Invoice>[] = [
      { id: "customer", header: <span>Cliente</span>, sortable: true },
    ];
    render(<DataTable items={invoices} columns={iconOnly} />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining("textValue"));
  });

  it("hint abre o texto no tooltip pelo foco", async () => {
    render(<DataTable items={invoices} columns={columns} />);

    const [head] = screen.getAllByRole("rowgroup");
    const hint = within(head).getByRole("button", { name: "Sobre Valor" });
    act(() => hint.focus());

    // O texto também está no `sr-only` do rótulo de cada cartão: confere o balão.
    await waitFor(() =>
      expect(document.querySelector('[data-slot="tooltip"]')).toHaveTextContent(
        "Valor com impostos",
      ),
    );
  });

  it("o ? é um gatilho próprio depois do botão de ordenar: Tab chega a ele e abre a dica", async () => {
    render(
      <DataTable
        items={invoices}
        columns={columns}
        slots={{ headerCell: ({ children }) => <>Coluna {children}</> }}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Coluna Valor" }));
    // O botão segue do kit: o conteúdo do slot e a ordem no nome (o sufixo do
    // cartão; sem CSS no jsdom, ele aparece nas duas larguras).
    expect(screen.getByRole("button", { name: "Coluna Valor, decrescente" })).toHaveFocus();
    await userEvent.tab();

    const [head] = screen.getAllByRole("rowgroup");
    expect(within(head).getByRole("button", { name: "Sobre Valor" })).toHaveFocus();
    await waitFor(() =>
      expect(document.querySelector('[data-slot="tooltip"]')).toHaveTextContent(
        "Valor com impostos",
      ),
    );
  });

  it("slots.headerCell envolve todo cabeçalho e o botão de ordenar segue funcionando", async () => {
    render(
      <DataTable
        items={invoices}
        columns={columns}
        slots={{
          headerCell: ({ column, children, sorted }) => (
            <span data-testid={`header-${column.id}`} data-sorted={String(sorted)}>
              {children}
            </span>
          ),
        }}
      />,
    );

    const head = () => screen.getAllByRole("rowgroup")[0];
    expect(within(head()).getByTestId("header-customer")).toHaveTextContent("Cliente");
    expect(within(head()).getByTestId("header-amount")).toHaveAttribute("data-sorted", "false");
    await userEvent.click(screen.getByRole("button", { name: "Cliente" }));

    expect(within(head()).getByTestId("header-customer")).toHaveAttribute("data-sorted", "asc");
    expect(within(bodyRows()[0]).getAllByRole("cell")[0]).toHaveTextContent("Livraria do Bairro");
  });

  it("rowProps chega ao tr (a linha e o cartão) e não troca o estado do kit", async () => {
    const enter = vi.fn();
    render(
      <DataTable
        items={invoices}
        columns={columns}
        selection={{ defaultSelected: ["f1"], bulkActions: () => [] }}
        rowProps={(invoice, { index, selected }) => ({
          "data-invoice": invoice.id,
          "data-index": String(index),
          "aria-selected": !selected,
          className: "custom-row-props",
          onPointerEnter: () => enter(invoice.id, selected),
        })}
      />,
    );

    const [first] = bodyRows();
    expect(first).toHaveAttribute("data-invoice", "f1");
    expect(first).toHaveAttribute("data-index", "0");
    expect(first).toHaveClass("custom-row-props");
    // O kit vence no estado que ele põe.
    expect(first).toHaveAttribute("aria-selected", "true");
    await userEvent.hover(first);
    expect(enter).toHaveBeenCalledWith("f1", true);
  });

  it("props nativas e a ref chegam à raiz", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<DataTable items={invoices} columns={columns} data-testid="faturas" ref={ref} />);

    expect(ref.current).toBe(screen.getByTestId("faturas"));
  });
  it("a instância vence o slotProps dos padrões (errorMessage e filterOptions)", async () => {
    render(
      <KitDefaults
        value={{
          DataTable: {
            slotProps: {
              queryState: { errorMessage: "Erro do padrão" },
              tableFilters: { collapse: "always" },
            },
          },
        }}
      >
        <DataTable
          items={invoices}
          columns={columns}
          query={{ status: "error", error: new Error("x") }}
          errorMessage="Erro da instância"
          filterFields={[{ type: "text", name: "customer", label: "Cliente" }]}
          filterOptions={{ collapse: false }}
        />
      </KitDefaults>,
    );

    // O aviso do erro com dado em tela (`Alert`) também chega sob demanda.
    expect(await screen.findByText("Erro da instância")).toBeInTheDocument();
    expect(screen.queryByText("Erro do padrão")).not.toBeInTheDocument();
    // `collapse: false` da instância: o campo fica à vista, sem o painel.
    expect(await screen.findByRole("textbox", { name: "Cliente" })).toBeInTheDocument();
  });

  it("slotProps.queryState.error troca o título do erro", () => {
    render(
      <DataTable
        items={invoices}
        columns={columns}
        query={{ status: "error", error: new Error("x") }}
        slotProps={{ queryState: { error: { title: "Faturas indisponíveis" } } }}
      />,
    );

    expect(screen.getByText("Faturas indisponíveis")).toBeInTheDocument();
  });

  it("no cartão, o ? da hint fica fora do Tab e o texto vai com o rótulo", () => {
    render(<DataTable items={invoices} columns={columns} />);

    const cell = within(bodyRows()[0]).getAllByRole("cell")[1];
    const hint = cell.querySelector('[data-slot="data-table-hint"]');
    expect(hint).toHaveAttribute("tabindex", "-1");
    expect(hint).toHaveAttribute("aria-hidden", "true");
    expect(cell).toHaveTextContent("Valor com impostos");
  });
  it("filterOptions.slotProps chega ao cartão dos filtros", async () => {
    render(
      <DataTable
        items={invoices}
        columns={columns}
        filterFields={[{ type: "text", name: "customer", label: "Cliente" }]}
        filterOptions={{ slotProps: { card: { className: "custom-filters-card" } } }}
      />,
    );

    const input = await screen.findByRole("textbox", { name: "Cliente" });
    expect(input.closest(".custom-filters-card")).not.toBeNull();
  });
});
