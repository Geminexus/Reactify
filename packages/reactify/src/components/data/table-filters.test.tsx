import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { TableFilters } from "./table-filters";
import type { FieldConfig } from "../form/field-types";

interface Filters {
  q?: string;
}

const fields: FieldConfig<Filters>[] = [{ type: "text", name: "q", label: "Buscar execução" }];

/** Dono dos filtros, contando cada valor que chega (cada um vira navegação e query na tela). */
function Controlled({ onCommit }: { onCommit: (values: Partial<Filters>) => void }) {
  const [values, setValues] = useState<Partial<Filters>>({});
  return (
    <TableFilters
      fields={fields}
      values={values}
      onChange={(next) => {
        onCommit(next);
        setValues(next);
      }}
    />
  );
}

describe("TableFilters", () => {
  it("texto digitado vira um filtro só, depois da pausa", async () => {
    const onCommit = vi.fn();
    render(<Controlled onCommit={onCommit} />);

    await userEvent.type(screen.getByRole("textbox", { name: "Buscar execução" }), "fatura");
    expect(onCommit).not.toHaveBeenCalled();

    await waitFor(() => expect(onCommit).toHaveBeenCalledTimes(1));
    expect(onCommit).toHaveBeenCalledWith({ q: "fatura" });
  });

  it("remover a pílula esvazia o campo", async () => {
    render(<Controlled onCommit={vi.fn()} />);
    const input = screen.getByRole("textbox", { name: "Buscar execução" });
    await userEvent.type(input, "fatura");
    const remove = await screen.findByRole("button", { name: "Remover filtro Buscar execução" });

    await userEvent.click(remove);

    expect(input).toHaveValue("");
  });
});

describe("TableFilters: pílulas", () => {
  function Static({
    fields: list,
    values,
  }: {
    fields: FieldConfig[];
    values: Record<string, unknown>;
  }) {
    return <TableFilters fields={list} values={values} onChange={vi.fn()} />;
  }

  it("data do filtro aparece como data, não como o valor cru", () => {
    render(
      <Static
        fields={[{ type: "date", name: "from", label: "Desde" }]}
        values={{ from: "2026-03-09" }}
      />,
    );
    const pills = screen.getByRole("list", { name: "Filtros aplicados" });
    expect(within(pills).getByText("Desde: 09/03/2026")).toBeInTheDocument();
  });

  it("autocomplete mostra o rótulo resolvido por loadOption", async () => {
    const loadOption = vi.fn(async (value: string) =>
      value === "u_42" ? { value, label: "Ana Souza" } : null,
    );
    render(
      <Static
        fields={[
          {
            type: "autocomplete",
            name: "owner",
            label: "Responsável",
            loadOptions: async () => [],
            loadOption,
          },
        ]}
        values={{ owner: "u_42" }}
      />,
    );
    const pills = screen.getByRole("list", { name: "Filtros aplicados" });
    expect(await within(pills).findByText("Responsável: Ana Souza")).toBeInTheDocument();
  });
});
