import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { MonthField } from "./month-field";
import { WeekField } from "./week-field";
import { YearField } from "./year-field";
import { FormBuilder } from "../form-builder";
import { KitProvider } from "../../../lib/kit-provider";

// "Hoje" fixo: as grades abrem no período de hoje e o marcam. Só o `Date` é
// falso; os timers seguem reais para o userEvent.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 31) });
});

afterEach(() => {
  vi.useRealTimers();
});

const openPanel = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
  return screen.findByRole("dialog");
};

describe("campo de mês", () => {
  it('digitar "122026" grava "2026-12" e o formulário envia o texto do ISO', async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ period: z.string().regex(/^\d{4}-\d{2}$/) })}
        fields={[{ type: "month", name: "period", label: "Competência" }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    const input = screen.getByRole("textbox", { name: "Competência" });
    await userEvent.type(input, "122026", { delay: null });
    expect(input).toHaveValue("12/2026");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ period: "2026-12" });
  });

  it("texto que não é mês mostra o motivo ao sair e vai ao valor como foi digitado", async () => {
    const onChange = vi.fn();
    render(<MonthField label="Competência" onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Competência" });
    await userEvent.type(input, "132026", { delay: null });
    await userEvent.tab();

    expect(screen.getByText("Digite uma data válida, no formato mm/aaaa.")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(onChange).toHaveBeenLastCalledWith("13/2026");
  });

  it("fora de min e max, o mês digitado mostra o limite e a célula fica desabilitada", async () => {
    render(<MonthField label="Competência" min="2026-03" max="2026-10" />);
    const input = screen.getByRole("textbox", { name: "Competência" });
    await userEvent.type(input, "012026", { delay: null });
    await userEvent.tab();
    expect(screen.getByText("Use uma data a partir de 03/2026.")).toBeInTheDocument();

    const panel = await openPanel();
    expect(within(panel).getByRole("button", { name: "fevereiro de 2026" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(within(panel).getByRole("button", { name: "março de 2026" })).not.toHaveAttribute(
      "aria-disabled",
    );
  });

  it("a grade escolhe o mês, fecha e marca o escolhido e o de hoje", async () => {
    const onChange = vi.fn();
    render(<MonthField label="Competência" defaultValue="2026-03" onChange={onChange} />);
    const panel = await openPanel();
    const grid = within(panel).getByRole("grid", { name: "Meses de 2026" });
    expect(within(grid).getAllByRole("gridcell")).toHaveLength(12);
    expect(within(grid).getByRole("gridcell", { selected: true })).toHaveTextContent("mar");
    expect(within(grid).getByRole("button", { name: "dezembro de 2026" })).toHaveAttribute(
      "aria-current",
      "date",
    );
    // O foco entra no mês escolhido.
    expect(within(grid).getByRole("button", { name: "março de 2026" })).toHaveFocus();

    await userEvent.click(within(grid).getByRole("button", { name: "julho de 2026" }));
    expect(onChange).toHaveBeenLastCalledWith("2026-07");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Competência" })).toHaveValue("07/2026");
  });

  it("no teclado, as setas andam na grade e passam ao ano vizinho na borda", async () => {
    const onChange = vi.fn();
    render(<MonthField label="Competência" defaultValue="2026-02" onChange={onChange} />);
    const panel = await openPanel();
    await userEvent.keyboard("{ArrowRight}");
    expect(within(panel).getByRole("button", { name: "março de 2026" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(within(panel).getByRole("button", { name: "junho de 2026" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(within(panel).getByRole("button", { name: "abril de 2026" })).toHaveFocus();
    // Acima da primeira linha: a mesma coluna, na última linha do ano anterior.
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(within(panel).getByRole("button", { name: "outubro de 2025" })).toHaveFocus();
    await userEvent.keyboard("{PageDown}{PageDown}");
    expect(within(panel).getByRole("button", { name: "outubro de 2027" })).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("2027-10");
  });

  it("o ano do cabeçalho abre a grade de anos, e escolher um ano volta aos meses dele", async () => {
    render(<MonthField label="Competência" defaultValue="2026-03" />);
    const panel = await openPanel();
    await userEvent.click(within(panel).getByRole("button", { name: "2026" }));
    const years = within(panel).getByRole("grid", { name: "Anos de 2016 a 2027" });
    await userEvent.click(within(years).getByRole("button", { name: "2024" }));
    const months = within(panel).getByRole("grid", { name: "Meses de 2024" });
    expect(within(months).getAllByRole("gridcell")).toHaveLength(12);
  });

  it("↑ e ↓ no campo somam e tiram um mês, sem sair de max", async () => {
    const onChange = vi.fn();
    render(
      <MonthField label="Competência" defaultValue="2026-11" max="2026-12" onChange={onChange} />,
    );
    const input = screen.getByRole("textbox", { name: "Competência" });
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith("2026-12");
    await userEvent.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenLastCalledWith("2026-11");
  });

  it("os nomes e a máscara seguem o locale do provider", async () => {
    render(
      <KitProvider locale="en-US" toaster={false}>
        <MonthField label="Billing month" defaultValue="2026-12" />
      </KitProvider>,
    );
    expect(screen.getByRole("textbox", { name: "Billing month" })).toHaveValue("12/2026");
    await userEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    const panel = await screen.findByRole("dialog");
    expect(within(panel).getByRole("button", { name: "December 2026" })).toHaveTextContent("Dec");
  });
});

describe("campo de ano", () => {
  it('digitar "2026" grava o número e o formulário o envia', async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ year: z.number().int() })}
        fields={[{ type: "year", name: "year", label: "Ano fiscal" }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    await userEvent.type(screen.getByRole("textbox", { name: "Ano fiscal" }), "2026", {
      delay: null,
    });
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ year: 2026 });
  });

  it("ano incompleto mostra o motivo ao sair, e fora de max, o limite", async () => {
    const onChange = vi.fn();
    render(<YearField label="Ano fiscal" max={2030} onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Ano fiscal" });
    await userEvent.type(input, "20", { delay: null });
    await userEvent.tab();
    expect(screen.getByText("Digite uma data válida, no formato aaaa.")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith("20");

    await userEvent.clear(input);
    await userEvent.type(input, "2031", { delay: null });
    await userEvent.tab();
    expect(screen.getByText("Use uma data até 2030.")).toBeInTheDocument();
  });

  it("a grade mostra 12 anos por página, troca de página e escolhe", async () => {
    const onChange = vi.fn();
    render(<YearField label="Ano fiscal" min={2020} onChange={onChange} />);
    const panel = await openPanel();
    const grid = within(panel).getByRole("grid", { name: "Anos de 2016 a 2027" });
    expect(within(grid).getByRole("button", { name: "2026" })).toHaveAttribute(
      "aria-current",
      "date",
    );
    expect(within(grid).getByRole("button", { name: "2019" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    // Antes de 2016 não há ano aceito: a página anterior não abre.
    expect(within(panel).getByRole("button", { name: "Anos anteriores" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await userEvent.click(within(panel).getByRole("button", { name: "Próximos anos" }));
    await userEvent.click(within(panel).getByRole("button", { name: "2030" }));
    expect(onChange).toHaveBeenLastCalledWith(2030);
    expect(screen.getByRole("textbox", { name: "Ano fiscal" })).toHaveValue("2030");
  });
});

describe("campo de semana", () => {
  it("clicar num dia escolhe a semana ISO dele, também na virada do ano", async () => {
    const onChange = vi.fn();
    render(<WeekField label="Semana do relatório" onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Semana do relatório" });
    await userEvent.click(input);
    const panel = await screen.findByRole("dialog");
    // 31 de dezembro de 2026 é quinta: semana 53 de 2026, que vai até 3 de janeiro.
    const day = panel.querySelector('button[data-day="2027-01-03"]') as HTMLElement;
    await userEvent.click(day);
    expect(onChange).toHaveBeenLastCalledWith("2026-W53");
    expect(input).toHaveValue("Semana 53 de 2026");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("o calendário mostra as semanas de segunda a domingo com o número na margem e a semana marcada", async () => {
    render(<WeekField label="Semana do relatório" defaultValue="2026-W53" defaultOpen />);
    const panel = await screen.findByRole("dialog");
    const selected = Array.from(panel.querySelectorAll("button[data-day]")).filter(
      (day) => day.closest("[aria-selected=true]") !== null,
    );
    expect(selected.map((day) => day.getAttribute("data-day"))).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
    // A linha começa na segunda, em pt-BR também.
    const firstRow = selected[0]?.closest("tr");
    expect(firstRow?.querySelector("button[data-day]")?.getAttribute("data-day")).toBe(
      "2026-12-28",
    );
    expect(firstRow?.textContent).toContain("53");
  });

  it("Enter abre o calendário, sem enviar o formulário, e o `formatValue` troca o texto", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ week: z.string().optional() })}
        defaultValues={{ week: "2026-W53" }}
        fields={[
          {
            type: "week",
            name: "week",
            label: "Semana",
            formatValue: (week) => `S${week.week}/${week.year}`,
          },
        ]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    const input = screen.getByRole("textbox", { name: "Semana" });
    expect(input).toHaveValue("S53/2026");
    await userEvent.click(input);
    await userEvent.keyboard("{Escape}");
    input.focus();
    await userEvent.keyboard("{Enter}");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("semana que não existe fica à vista com erro, e os dias antes de min ficam desabilitados", async () => {
    render(<WeekField label="Semana" defaultValue="2025-W53" min="2026-W50" />);
    const input = screen.getByRole("textbox", { name: "Semana" });
    expect(input).toHaveValue("2025-W53");
    expect(input).toHaveAttribute("aria-invalid", "true");
    await userEvent.click(input);
    const panel = await screen.findByRole("dialog");
    // 7 de dezembro de 2026 abre a semana 50; o dia 6 fica antes dela.
    expect(panel.querySelector('button[data-day="2026-12-06"]')).toBeDisabled();
    expect(panel.querySelector('button[data-day="2026-12-07"]')).not.toBeDisabled();
  });
});
