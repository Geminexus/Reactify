import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { DateTimeField } from "./date-time-field";
import { FormBuilder } from "../form-builder";
import { KitProvider } from "../../../lib/kit-provider";

// "Hoje" fixo: o calendário abre no mês de hoje. Só o `Date` é falso; os
// timers seguem reais para o userEvent.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 2, 10, 9, 0) });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("campo de data e hora: digitação", () => {
  it('digitar "150320261430" grava o instante e o formulário envia o Date', async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ pickup: z.date() })}
        fields={[{ type: "datetime", name: "pickup", label: "Retirada" }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    const input = screen.getByRole("textbox", { name: "Retirada" });
    await userEvent.type(input, "150320261430", { delay: null });
    expect(input).toHaveValue("15/03/2026 14:30");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ pickup: new Date(2026, 2, 15, 14, 30) });
  });

  it("ao sair, completa a hora que falta por óbvio; só a data mostra o motivo", async () => {
    const onChange = vi.fn();
    render(<DateTimeField label="Retirada" onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Retirada" });

    await userEvent.type(input, "1503202614", { delay: null });
    // Incompleto enquanto se digita: vai ao formulário como `Date` inválido.
    expect(Number.isNaN(onChange.mock.lastCall?.[0].getTime())).toBe(true);
    await userEvent.tab();
    expect(input).toHaveValue("15/03/2026 14:00");
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 2, 15, 14, 0));

    await userEvent.clear(input);
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    await userEvent.type(input, "15032026", { delay: null });
    await userEvent.tab();
    expect(
      screen.getByText("Digite data e hora válidas, no formato dd/mm/aaaa hh:mm."),
    ).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("`min` e `max` valem com a hora: o digitado fora deles mostra o limite", async () => {
    const onChange = vi.fn();
    render(
      <DateTimeField
        label="Retirada"
        min={new Date(2026, 2, 15, 8, 0)}
        max={new Date(2026, 2, 20, 18, 0)}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Retirada" });
    await userEvent.type(input, "150320260730", { delay: null });
    await userEvent.tab();
    expect(screen.getByText("Use data e hora a partir de 15/03/2026 08:00.")).toBeInTheDocument();
    expect(Number.isNaN(onChange.mock.lastCall?.[0].getTime())).toBe(true);

    await userEvent.clear(input);
    await userEvent.type(input, "200320261830", { delay: null });
    await userEvent.tab();
    expect(screen.getByText("Use data e hora até 20/03/2026 18:00.")).toBeInTheDocument();
  });

  it("segue o locale do provider: mm/dd/yyyy e relógio de 12 horas em en-US", async () => {
    const onChange = vi.fn();
    render(
      <KitProvider locale="en-US">
        <DateTimeField label="Pickup" onChange={onChange} />
      </KitProvider>,
    );
    const input = screen.getByRole("textbox", { name: "Pickup" });
    expect(input).toHaveAttribute("placeholder", "mm/dd/yyyy hh:mm AM/PM");
    await userEvent.type(input, "031520260230p", { delay: null });
    await userEvent.tab();
    expect(input).toHaveValue("03/15/2026 02:30 PM");
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 2, 15, 14, 30));
  });
});

describe("campo de data e hora: painel", () => {
  it("escolher o dia mantém o painel aberto com a hora que havia; escolher o horário fecha", async () => {
    const onChange = vi.fn();
    render(
      <DateTimeField
        label="Retirada"
        defaultValue={new Date(2026, 2, 10, 14, 30)}
        step={30}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário e horários" }));
    await userEvent.click(await screen.findByRole("button", { name: /12 de março de 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 2, 12, 14, 30));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    const list = screen.getByRole("listbox", { name: "Retirada" });
    expect(within(list).getByRole("option", { name: "14:30" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.click(within(list).getByRole("option", { name: "16:00" }));
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 2, 12, 16, 0));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Retirada" })).toHaveValue("12/03/2026 16:00");
  });

  it("no dia do `min`, a lista começa na hora dele, e o dia escolhido sem hora cai nela", async () => {
    const onChange = vi.fn();
    render(
      <DateTimeField
        label="Retirada"
        min={new Date(2026, 2, 12, 9, 30)}
        step={60}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário e horários" }));
    expect(await screen.findByRole("button", { name: /11 de março de 2026/ })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: /12 de março de 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 2, 12, 9, 30));

    const options = within(screen.getByRole("listbox", { name: "Retirada" })).getAllByRole(
      "option",
    );
    expect(options[0]).toHaveTextContent("09:30");
    expect(options[1]).toHaveTextContent("10:30");
  });
});

describe("campo de data e hora: valor em texto", () => {
  it('com valueFormat="iso", lê e grava o texto local yyyy-MM-ddTHH:mm, que o schema aceita', async () => {
    const onSubmit = vi.fn(async () => {});
    const schema = z.object({ pickup: z.iso.datetime({ local: true }) });
    render(
      <FormBuilder
        schema={schema}
        defaultValues={{ pickup: "2026-03-15T14:30" }}
        fields={[{ type: "datetime", name: "pickup", label: "Retirada", valueFormat: "iso" }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    const input = screen.getByRole("textbox", { name: "Retirada" });
    expect(input).toHaveValue("15/03/2026 14:30");

    await userEvent.clear(input);
    await userEvent.type(input, "160320260915", { delay: null });
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ pickup: "2026-03-16T09:15" });
  });

  it("valor de outro tipo é erro de quem passou, com o nome do campo", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        // @ts-expect-error uso inválido de propósito: o valor é um Date.
        <DateTimeField label="Retirada" name="pickup" value="2026-03-15T14:30" />,
      ),
    ).toThrow(/pickup/);
    quiet.mockRestore();
  });
});
