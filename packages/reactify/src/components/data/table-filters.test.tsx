import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { TableFilters } from "./table-filters";
import type { FilterFieldConfig } from "./table-filters";
import { KitProvider } from "../../lib/kit-provider";
import { KitDefaults } from "../../lib/kit-defaults";
import { matchesWidth, stubMatchMedia } from "../../test/match-media";

interface Filters {
  q?: string;
}

const fields: FilterFieldConfig<Filters>[] = [{ type: "text", name: "q", label: "Buscar pedido" }];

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

    await userEvent.type(screen.getByRole("textbox", { name: "Buscar pedido" }), "fatura");
    expect(onCommit).not.toHaveBeenCalled();

    await waitFor(() => expect(onCommit).toHaveBeenCalledTimes(1));
    expect(onCommit).toHaveBeenCalledWith({ q: "fatura" });
  });

  it("remover a pílula esvazia o campo", async () => {
    render(<Controlled onCommit={vi.fn()} />);
    const input = screen.getByRole("textbox", { name: "Buscar pedido" });
    await userEvent.type(input, "fatura");
    const remove = await screen.findByRole("button", { name: "Remover filtro Buscar pedido" });

    await userEvent.click(remove);

    expect(input).toHaveValue("");
  });
});

describe("TableFilters: pílulas", () => {
  function Static({
    fields: list,
    values,
  }: {
    fields: FilterFieldConfig[];
    values: Record<string, unknown>;
  }) {
    return <TableFilters fields={list} values={values} onChange={vi.fn()} />;
  }

  it("data do filtro aparece como data, não como o valor cru", () => {
    render(
      <Static
        fields={[{ type: "date", name: "from", label: "Desde" }]}
        values={{ from: new Date(2026, 2, 9) }}
      />,
    );
    const pills = screen.getByRole("list", { name: "Filtros aplicados" });
    expect(within(pills).getByText("Desde: 09/03/2026")).toBeInTheDocument();
  });

  it("com o cartão tonal por padrão, a pílula sai do tonal para não sumir no fundo", () => {
    render(
      <KitDefaults value={{ Card: { variant: "tonal" } }}>
        <Static fields={[{ type: "text", name: "q", label: "Cliente" }]} values={{ q: "Ana" }} />
      </KitDefaults>,
    );
    const pill = screen.getByText("Cliente: Ana").closest("[data-slot=chip]");
    expect(pill).toHaveAttribute("data-variant", "outlined");
  });

  it("o cartão dos filtros segue o padrão de Card mais interno, não a global de fora", () => {
    render(
      <KitProvider>
        <KitDefaults value={{ Card: { density: "comfortable", variant: "tonal" } }}>
          <Static fields={[{ type: "text", name: "q", label: "Cliente" }]} values={{ q: "Ana" }} />
        </KitDefaults>
        <Static fields={[{ type: "text", name: "r", label: "Produto" }]} values={{ r: "Caneta" }} />
      </KitProvider>,
    );
    const frameOf = (text: string) => screen.getByText(text).closest("[data-slot=card]");
    // O interno define a superfície (tonal) e a densidade; fora dele, o cartão
    // fica no padrão do componente (`outlined`).
    expect(frameOf("Cliente: Ana")).toHaveAttribute("data-variant", "tonal");
    expect(frameOf("Produto: Caneta")).toHaveAttribute("data-variant", "outlined");
  });

  it("a data da pílula segue o locale do KitProvider", () => {
    render(
      <KitProvider locale="en-US">
        <Static
          fields={[{ type: "date", name: "dueAt", label: "Vencimento" }]}
          values={{ dueAt: new Date(2026, 2, 9) }}
        />
      </KitProvider>,
    );
    // O locale en-US também traz os textos do kit em inglês.
    const pills = screen.getByRole("list", { name: "Applied filters" });
    expect(within(pills).getByText("Vencimento: 3/9/26")).toBeInTheDocument();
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

describe("TableFilters: data digitada", () => {
  function DateFilter({ onCommit }: { onCommit: (values: Record<string, unknown>) => void }) {
    const [values, setValues] = useState<Record<string, unknown>>({});
    return (
      <TableFilters
        fields={[{ type: "date", name: "since", label: "Desde" }]}
        values={values}
        onChange={(next) => {
          onCommit(next);
          setValues(next);
        }}
      />
    );
  }

  it("data incompleta não aplica filtro nem cria pílula", async () => {
    const onCommit = vi.fn();
    render(<DateFilter onCommit={onCommit} />);
    const input = screen.getByRole("textbox", { name: "Desde" });

    await userEvent.type(input, "1503");

    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.queryByRole("list", { name: "Filtros aplicados" })).not.toBeInTheDocument();
    expect(input).toHaveValue("15/03");
  });

  it("data completa aplica o filtro uma vez", async () => {
    const onCommit = vi.fn();
    render(<DateFilter onCommit={onCommit} />);

    await userEvent.type(screen.getByRole("textbox", { name: "Desde" }), "15032026");

    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith({ since: new Date(2026, 2, 15) });
  });

  it("filtro de período com `presets`: o atalho aplica o intervalo e vira pílula", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 2, 10) });
    const onChange = vi.fn();
    function PeriodFilter() {
      const [values, setValues] = useState<Record<string, unknown>>({});
      return (
        <TableFilters
          fields={[{ type: "date", name: "period", label: "Período", range: true, presets: true }]}
          values={values}
          onChange={(next) => {
            onChange(next);
            setValues(next);
          }}
        />
      );
    }
    render(<PeriodFilter />);

    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    const presets = await screen.findByRole("group", { name: "Atalhos de período" });
    await userEvent.click(within(presets).getByRole("button", { name: "Mês passado" }));

    expect(onChange).toHaveBeenLastCalledWith({
      period: { from: new Date(2026, 1, 1), to: new Date(2026, 1, 28) },
    });
    const pills = screen.getByRole("list", { name: "Filtros aplicados" });
    expect(within(pills).getByText("Período: 01/02/2026 – 28/02/2026")).toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe("TableFilters: estado próprio e contêiner", () => {
  afterEach(() => vi.unstubAllGlobals());

  const orderFields: FilterFieldConfig[] = [
    { type: "text", name: "q", label: "Buscar pedido", inline: true },
    {
      type: "select",
      name: "status",
      label: "Situação",
      options: [
        { value: "paid", label: "Pago" },
        { value: "pending", label: "Pendente" },
      ],
    },
  ];

  /** O `ResizeObserver` entrega, ao observar, a largura pedida da content box. */
  function stubContainerWidth(width: number) {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        callback: ResizeObserverCallback;
        constructor(callback: ResizeObserverCallback) {
          this.callback = callback;
        }
        observe(target: Element) {
          this.callback(
            [{ target, contentRect: { width } } as unknown as ResizeObserverEntry],
            this as unknown as ResizeObserver,
          );
        }
        unobserve() {}
        disconnect() {}
      },
    );
  }

  it("defaultValues sem estado no app aplica e mostra a pílula", async () => {
    const onChange = vi.fn();
    render(<TableFilters fields={fields} defaultValues={{ q: "fatura" }} onChange={onChange} />);
    const pills = screen.getByRole("list", { name: "Filtros aplicados" });
    expect(within(pills).getByText("Buscar pedido: fatura")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Remover filtro Buscar pedido" }));

    expect(onChange).toHaveBeenCalledWith({});
    expect(screen.getByRole("textbox", { name: "Buscar pedido" })).toHaveValue("");
    await waitFor(() =>
      expect(screen.queryByRole("list", { name: "Filtros aplicados" })).not.toBeInTheDocument(),
    );
  });

  it("recolhe no contêiner estreito mesmo com a tela larga", () => {
    stubMatchMedia((query) => matchesWidth(query, 1440));
    stubContainerWidth(360);
    const { unmount } = render(<TableFilters fields={orderFields} />);
    expect(screen.getByRole("button", { name: "Filtros" })).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Situação" })).not.toBeInTheDocument();
    unmount();

    stubContainerWidth(640);
    render(<TableFilters fields={orderFields} />);
    expect(screen.getByRole("combobox", { name: "Situação" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Filtros/ })).not.toBeInTheDocument();
  });
});

describe("TableFilters classNames", () => {
  it("classNames.chip chega em cada pílula e o padrão de TableFilters soma no limpar", () => {
    render(
      <KitDefaults value={{ TableFilters: { classNames: { clear: "custom-clear-defaults" } } }}>
        <TableFilters
          fields={fields}
          values={{ q: "fatura" }}
          onChange={() => {}}
          classNames={{ chip: "custom-chip", chips: "custom-chips" }}
        />
      </KitDefaults>,
    );

    const remove = screen.getByRole("button", { name: "Remover filtro Buscar pedido" });
    expect(remove.closest("[data-slot=chip]")).toHaveClass("custom-chip");
    expect(screen.getByRole("list", { name: "Filtros aplicados" })).toHaveClass("custom-chips");
    expect(screen.getByRole("button", { name: "Limpar filtros" })).toHaveClass(
      "custom-clear-defaults",
    );
  });
});

describe("TableFilters: clique na raiz", () => {
  it("onClick e onClickCapture do app chegam os dois no cartão dos filtros", async () => {
    const onClick = vi.fn();
    const onClickCapture = vi.fn();
    render(
      <TableFilters
        fields={fields}
        onChange={() => {}}
        onClick={onClick}
        onClickCapture={onClickCapture}
        data-testid="filtros"
      />,
    );
    await userEvent.click(screen.getByTestId("filtros"));
    expect(onClickCapture).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
