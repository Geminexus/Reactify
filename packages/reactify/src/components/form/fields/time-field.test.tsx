import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { TimeField } from "./time-field";
import { FormBuilder } from "../form-builder";
import { KitProvider } from "../../../lib/kit-provider";

describe("campo de hora: digitação", () => {
  it('digitar "1430" grava "14:30" e o formulário envia o texto em 24 horas', async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ delivery: z.iso.time() })}
        fields={[{ type: "time", name: "delivery", label: "Horário da entrega" }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    const input = screen.getByRole("textbox", { name: "Horário da entrega" });
    await userEvent.type(input, "1430", { delay: null });
    expect(input).toHaveValue("14:30");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ delivery: "14:30" });
  });

  it("texto que não é hora mostra o motivo ao sair e não vira horário", async () => {
    const onChange = vi.fn();
    render(<TimeField label="Horário" onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Horário" });
    await userEvent.type(input, "2575", { delay: null });
    await userEvent.tab();

    expect(screen.getByText("Digite um horário válido, no formato hh:mm.")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "true");
    // O texto que não é hora vai ao valor como foi digitado: o schema o recusa.
    expect(onChange).toHaveBeenLastCalledWith("25:75");
  });

  it('ao sair, completa o que falta por óbvio: "9" vira 09:00', async () => {
    const onChange = vi.fn();
    render(<TimeField label="Horário" onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Horário" });
    await userEvent.type(input, "09", { delay: null });
    await userEvent.tab();

    expect(input).toHaveValue("09:00");
    expect(onChange).toHaveBeenLastCalledWith("09:00");
  });

  it("fora de min e max, o horário digitado mostra o limite", async () => {
    render(<TimeField label="Horário" min="08:00" max="18:00" />);
    const input = screen.getByRole("textbox", { name: "Horário" });
    await userEvent.type(input, "0730", { delay: null });
    await userEvent.tab();

    expect(screen.getByText("Use um horário a partir de 08:00.")).toBeInTheDocument();
  });
});

describe("campo de hora: relógio do locale", () => {
  it("em en-US mostra e aceita o relógio de 12 horas, e o valor segue em 24", async () => {
    const onChange = vi.fn();
    render(
      <KitProvider locale="en-US">
        <TimeField label="Delivery time" defaultValue="14:30" onChange={onChange} />
      </KitProvider>,
    );
    const input = screen.getByRole("textbox", { name: "Delivery time" });
    expect(input).toHaveValue("02:30 PM");

    await userEvent.clear(input);
    await userEvent.type(input, "0915p", { delay: null });
    expect(onChange).toHaveBeenLastCalledWith("21:15");
  });
});

describe("campo de hora: setas e lista", () => {
  it("↑ soma um à parte sob o cursor, sem sair do limite", async () => {
    const onChange = vi.fn();
    render(<TimeField label="Horário" defaultValue="16:30" max="18:00" onChange={onChange} />);
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Horário" });
    input.focus();
    input.setSelectionRange(4, 4);
    await userEvent.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenLastCalledWith("16:29");

    input.setSelectionRange(0, 0);
    await userEvent.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith("17:29");
    // 18:29 passaria do limite: para no `max`.
    await userEvent.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith("18:00");
  });

  it("a lista traz os horários do passo dentro da faixa, e escolher grava e fecha", async () => {
    const onChange = vi.fn();
    render(<TimeField label="Horário" min="08:00" max="09:00" step={15} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir horários" }));

    const options = await screen.findAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual([
      "08:00",
      "08:15",
      "08:30",
      "08:45",
      "09:00",
    ]);
    await userEvent.click(screen.getByRole("option", { name: "08:45" }));
    expect(onChange).toHaveBeenLastCalledWith("08:45");
    expect(screen.getByRole("textbox", { name: "Horário" })).toHaveValue("08:45");
  });

  it("limpar entrega undefined", async () => {
    const onChange = vi.fn();
    render(<TimeField label="Horário" defaultValue="10:00" clearable onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });
});
