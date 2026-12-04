import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import { KitProvider } from "../../../lib/kit-provider";
import { enUSMessages } from "../../../lib/messages/en-US";

interface CustomerRow {
  id: string;
  name: string;
  since: string;
  spent: number;
}

const customers: CustomerRow[] = [
  { id: "c1", name: "Zoe", since: "2026-03-09", spent: 1234.5 },
  { id: "c2", name: "Åsa", since: "2025-11-20", spent: 80 },
];

const columns: ColumnConfig<CustomerRow>[] = [
  { id: "name", header: "Name", type: "text", sortable: true },
  { id: "since", header: "Since", type: "date" },
  { id: "spent", header: "Spent", type: "number", format: "currency" },
];

function CustomersTable() {
  const [state, setState] = useState<TableState>({ page: 1, pageSize: 10, filters: {} });
  return (
    <DataTable<CustomerRow>
      mode="client"
      items={customers}
      columns={columns}
      getItemId={(row) => row.id}
      query={{ status: "success", error: null, isFetching: false, refetch: vi.fn() }}
      empty={{ title: "No customers yet" }}
      state={state}
      onStateChange={setState}
    />
  );
}

function renderIn(locale: string) {
  render(
    <KitProvider locale={locale} currency="USD" messages={enUSMessages} themeStorageKey={null}>
      <CustomersTable />
    </KitProvider>,
  );
}

function rows(): string[][] {
  const [, body] = screen.getAllByRole("rowgroup");
  return within(body)
    .getAllByRole("row")
    .map((row) =>
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent ?? ""),
    );
}

describe("DataTable no locale do KitProvider", () => {
  it("data e moeda saem no locale e na moeda do provider", () => {
    renderIn("en-US");
    expect(rows()).toContainEqual(["Zoe", "3/9/26, 12:00 AM", "$1,234.50"]);
  });

  it.each([
    ["en-US", ["Åsa", "Zoe"]],
    ["sv-SE", ["Zoe", "Åsa"]],
  ])("em %s, o texto ordena na ordem alfabética do locale", async (locale, order) => {
    renderIn(locale);
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(rows().map(([name]) => name)).toEqual(order);
  });

  it("o topo conta os itens no idioma do provider", () => {
    renderIn("en-US");
    expect(screen.getByText("2 items")).toBeInTheDocument();
  });

  it("coluna de data com format date mostra só o dia", () => {
    const dateOnly: ColumnConfig<CustomerRow>[] = [
      { id: "name", header: "Name", type: "text" },
      { id: "since", header: "Since", type: "date", format: "date" },
    ];
    render(
      <KitProvider locale="en-US" messages={enUSMessages}>
        <DataTable<CustomerRow>
          mode="client"
          items={customers}
          columns={dateOnly}
          getItemId={(row) => row.id}
          query={{ status: "success", error: null, isFetching: false, refetch: vi.fn() }}
          empty={{ title: "No customers yet" }}
          state={{ page: 1, pageSize: 10, filters: {} }}
          onStateChange={vi.fn()}
        />
      </KitProvider>,
    );
    expect(rows()).toContainEqual(["Zoe", "3/9/26"]);
  });
});
