import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable } from "./data-table";
import type { ColumnConfig } from "./columns";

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
  it("headerClassName vai ao th e ao rótulo do cartão; cellClassName varia por linha", () => {
    render(<DataTable items={invoices} columns={columns} />);

    const [head] = screen.getAllByRole("rowgroup");
    const [customerHeader, amountHeader] = within(head).getAllByRole("columnheader");
    expect(customerHeader).toHaveClass("custom-header");
    expect(amountHeader).toHaveClass("custom-amount-header");
    // O rótulo do cartão (prioridade 2) leva a classe da coluna.
    const [first, second] = bodyRows();
    const amountCell = within(first).getAllByRole("cell")[1];
    expect(amountCell.querySelector('[data-slot="data-table-card-label"]')).toHaveClass(
      "custom-amount-header",
    );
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

    expect(await screen.findByText("Valor com impostos")).toBeInTheDocument();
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

    expect(screen.getByTestId("header-customer")).toHaveTextContent("Cliente");
    expect(screen.getByTestId("header-amount")).toHaveAttribute("data-sorted", "false");
    await userEvent.click(screen.getByRole("button", { name: "Cliente" }));

    expect(screen.getByTestId("header-customer")).toHaveAttribute("data-sorted", "asc");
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
});
