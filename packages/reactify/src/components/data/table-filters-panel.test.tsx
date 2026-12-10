import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Card } from "../content/card/card";
import { KitDefaults } from "../../lib/kit-defaults";
import { DEFAULT_DEBOUNCE_MS } from "../../lib/timing-defaults";
import { TableFilters, type FilterFieldConfig, type TableFiltersProps } from "./table-filters";

interface OrderFilters {
  q?: string;
  status?: string;
  customer?: string;
}

const fields: FilterFieldConfig<OrderFilters>[] = [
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
  { type: "text", name: "customer", label: "Cliente" },
];

type HarnessProps = Partial<Omit<TableFiltersProps<OrderFilters>, "onChange">> & {
  onChange?: (values: Partial<OrderFilters>) => void;
};

/** Dono dos filtros aplicados; o espião conta cada aplicação. */
function Harness({ values: start = {}, onChange = vi.fn(), ...props }: HarnessProps) {
  const [values, setValues] = useState<Partial<OrderFilters>>(start);
  return (
    <TableFilters
      collapse="always"
      fields={fields}
      {...props}
      values={values}
      onChange={(next) => {
        onChange(next);
        setValues(next);
      }}
    />
  );
}

const filtersButton = (name: string | RegExp = /^Filtros/) => screen.getByRole("button", { name });

async function openPanel() {
  await userEvent.click(filtersButton());
  return screen.findByRole("dialog", { name: "Filtros" });
}

async function choose(combobox: string, option: string) {
  await userEvent.click(screen.getByRole("combobox", { name: combobox }));
  await userEvent.click(await screen.findByRole("option", { name: option }));
}

describe("TableFilters em painel", () => {
  it("o campo inline fica à vista; os do painel só aparecem ao abrir Filtros", async () => {
    render(<Harness />);

    expect(screen.getByRole("textbox", { name: "Buscar pedido" })).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Situação" })).not.toBeInTheDocument();

    const dialog = await openPanel();
    expect(within(dialog).getByRole("combobox", { name: "Situação" })).toBeInTheDocument();
  });

  it("o botão conta os filtros aplicados do painel e a pílula continua sob a barra", () => {
    const { unmount } = render(<Harness values={{ status: "paid" }} />);
    expect(filtersButton("Filtros 1 ativo")).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.getByText("Situação: Pago")).toBeInTheDocument();
    unmount();

    render(<Harness />);
    expect(filtersButton("Filtros")).toBeInTheDocument();
  });

  it("mexer no painel não aplica; Aplicar chama onChange uma vez e fecha", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await openPanel();

    await choose("Situação", "Pendente");
    await userEvent.type(screen.getByRole("textbox", { name: "Cliente" }), "Ana");
    await new Promise((resolve) => setTimeout(resolve, DEFAULT_DEBOUNCE_MS + 50));
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Aplicar" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ status: "pending", customer: "Ana" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("fechar por Esc descarta o rascunho: reabrir mostra o valor aplicado", async () => {
    const onChange = vi.fn();
    render(<Harness values={{ status: "paid" }} onChange={onChange} />);
    await openPanel();
    await choose("Situação", "Pendente");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onChange).not.toHaveBeenCalled();

    const dialog = await openPanel();
    expect(within(dialog).getByRole("combobox", { name: "Situação" })).toHaveTextContent("Pago");
  });

  it("Limpar esvazia o painel sem aplicar; Aplicar depois mantém só a busca inline", async () => {
    const onChange = vi.fn();
    render(
      <Harness values={{ q: "caneta", status: "paid", customer: "Ana" }} onChange={onChange} />,
    );
    const dialog = await openPanel();

    await userEvent.click(within(dialog).getByRole("button", { name: "Limpar" }));

    expect(within(dialog).getByRole("textbox", { name: "Cliente" })).toHaveValue("");
    expect(within(dialog).getByRole("combobox", { name: "Situação" })).not.toHaveTextContent(
      "Pago",
    );
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole("button", { name: "Aplicar" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ q: "caneta" });
  });

  it("o foco volta ao botão Filtros depois de Aplicar e de Esc", async () => {
    render(<Harness />);

    await openPanel();
    await userEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(filtersButton()).toHaveFocus());

    await openPanel();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(filtersButton()).toHaveFocus());
  });

  it("remover a pílula com o painel fechado aplica na hora", async () => {
    const onChange = vi.fn();
    render(<Harness values={{ status: "paid" }} onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "Remover filtro Situação" }));

    expect(onChange).toHaveBeenCalledWith({});
  });

  it("collapse={false} deixa os campos na grade, sem botão Filtros", () => {
    render(<Harness collapse={false} />);

    expect(screen.getByRole("combobox", { name: "Situação" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Filtros/ })).not.toBeInTheDocument();
  });

  it("o nome acessível contém o texto visível do botão (label-in-name)", () => {
    render(<Harness values={{ status: "paid", customer: "Ana" }} />);

    const trigger = filtersButton("Filtros 2 ativos");
    expect(trigger).toHaveTextContent("Filtros 2");
  });

  it("slots.button recebe a contagem e classNames.button chega no botão", () => {
    const button = vi.fn(({ count }: { count: number }) => `Refinar (${count})`);
    render(
      <Harness
        values={{ status: "paid" }}
        slots={{ button }}
        classNames={{ button: "custom-button" }}
      />,
    );

    expect(button).toHaveBeenCalledWith({ count: 1 }, expect.any(Function));
    // Com slot, o nome vem do conteúdo do slot.
    const trigger = filtersButton("Refinar (1)");
    expect(trigger).toHaveClass("custom-button");
  });
});

describe("TableFilters: collapse por breakpoint do contêiner", () => {
  afterEach(() => vi.unstubAllGlobals());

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

  it('collapse="md" recolhe abaixo de 48rem de contêiner e mostra a grade a partir dele', () => {
    stubContainerWidth(700);
    const { unmount } = render(<Harness collapse="md" />);
    expect(filtersButton("Filtros")).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Situação" })).not.toBeInTheDocument();
    unmount();

    stubContainerWidth(800);
    render(<Harness collapse="md" />);
    expect(screen.getByRole("combobox", { name: "Situação" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Filtros/ })).not.toBeInTheDocument();
  });
});

describe("TableFilters: slotProps", () => {
  it("slotProps.dialog chega ao Dialog do painel", async () => {
    render(
      <TableFilters
        fields={fields}
        collapse="always"
        slotProps={{ dialog: { mobile: "dialog", className: "custom-dialog" } }}
      />,
    );
    await userEvent.click(filtersButton());
    const dialog = await screen.findByRole("dialog", { name: "Filtros" });
    expect(dialog).toHaveClass("custom-dialog");
    expect(within(dialog).getByRole("textbox", { name: "Cliente" })).toBeInTheDocument();
  });

  it("slotProps.card vence o variant da peça e marca o modo painel no data-collapsed", () => {
    render(
      <TableFilters
        fields={fields}
        collapse="always"
        variant="outlined"
        slotProps={{ card: { variant: "tonal", className: "custom-card" } }}
      />,
    );
    const root = screen.getByRole("search");
    expect(root).toHaveAttribute("data-collapsed", "true");
    expect(root.closest("[data-slot=card]")).toHaveAttribute("data-variant", "tonal");
    expect(root.closest("[data-slot=card]")).toHaveClass("custom-card");
  });
});

describe("TableFilters: slotProps das pílulas e do limpar", () => {
  const applied = { q: "fatura" };

  it("slotProps.chip e slotProps.clearButton chegam à pílula e ao Limpar", () => {
    render(
      <TableFilters
        fields={fields}
        collapse={false}
        values={applied}
        onChange={() => {}}
        slotProps={{
          chip: { variant: "text", className: "custom-chip" },
          clearButton: { variant: "text", className: "custom-clear" },
        }}
      />,
    );
    const chip = screen
      .getByRole("button", { name: "Remover filtro Buscar pedido" })
      .closest("[data-slot=chip]");
    expect(chip).toHaveClass("custom-chip");
    expect(chip).toHaveAttribute("data-variant", "text");
    expect(screen.getByRole("button", { name: "Limpar filtros" })).toHaveClass("custom-clear");
  });

  it("slotProps.chip vence o ajuste do quadro tonal", () => {
    render(
      <TableFilters
        fields={fields}
        collapse={false}
        variant="tonal"
        values={applied}
        onChange={() => {}}
        slotProps={{ chip: { variant: "flat" } }}
      />,
    );
    const chip = screen
      .getByRole("button", { name: "Remover filtro Buscar pedido" })
      .closest("[data-slot=chip]");
    expect(chip).toHaveAttribute("data-variant", "flat");
  });
});

describe("TableFilters: slotProps.card e padrões", () => {
  it("slotProps.card é ignorado dentro de um Card", () => {
    render(
      <Card>
        <TableFilters
          fields={fields}
          collapse="always"
          slotProps={{ card: { variant: "tonal", className: "custom-card" } }}
        />
      </Card>,
    );
    expect(document.querySelectorAll("[data-slot=card]")).toHaveLength(1);
    expect(document.querySelector(".custom-card")).toBeNull();
  });

  it("KitDefaults.TableFilters.slotProps soma e a instância vence", async () => {
    render(
      <KitDefaults
        value={{
          TableFilters: {
            slotProps: { dialog: { className: "default-dialog" }, card: { variant: "flat" } },
          },
        }}
      >
        <TableFilters
          fields={fields}
          collapse="always"
          slotProps={{ card: { variant: "tonal" }, dialog: { className: "own-dialog" } }}
        />
      </KitDefaults>,
    );
    expect(screen.getByRole("search").closest("[data-slot=card]")).toHaveAttribute(
      "data-variant",
      "tonal",
    );
    await userEvent.click(filtersButton());
    const dialog = await screen.findByRole("dialog", { name: "Filtros" });
    expect(dialog).toHaveClass("own-dialog");
  });
});
