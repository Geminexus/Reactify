import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import { NumberField } from "./number-field";

describe("campo de número com clearable", () => {
  it("Limpar esvazia um valor inicial e o envio sai sem ele", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ steps: z.number().optional() })}
        sections={[
          {
            fields: [{ type: "number", name: "steps", label: "Máximo de passos", clearable: true }],
          },
        ]}
        defaultValues={{ steps: 12 }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByLabelText("Máximo de passos");
    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));

    expect(input).toHaveValue("");
    expect(input).toHaveFocus();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ steps: undefined });
  });
});

describe("campo de número com step", () => {
  it('"Aumentar" anda de 5 em 5 e para no max; o envio leva o número', async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ steps: z.number() })}
        sections={[
          {
            fields: [
              { type: "number", name: "steps", label: "Máximo de passos", step: 5, max: 18 },
            ],
          },
        ]}
        defaultValues={{ steps: 10 }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByLabelText("Máximo de passos");
    const increase = screen.getByRole("button", { name: "Aumentar" });

    await userEvent.click(increase);
    expect(input).toHaveValue("15");

    await userEvent.click(increase);
    expect(input).toHaveValue("18");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ steps: 18 });
  });

  it("a seta do teclado respeita o step e o min", async () => {
    render(
      <FormBuilder
        schema={z.object({ steps: z.number() })}
        sections={[
          {
            fields: [{ type: "number", name: "steps", label: "Máximo de passos", step: 5, min: 2 }],
          },
        ]}
        defaultValues={{ steps: 10 }}
        onSubmit={vi.fn(async () => {})}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByLabelText("Máximo de passos");
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowDown}");
    expect(input).toHaveValue("5");

    await userEvent.keyboard("{ArrowDown}");
    expect(input).toHaveValue("2");
  });

  it("precision mostra as casas decimais no locale do provider", async () => {
    render(
      <FormBuilder
        schema={z.object({ temperature: z.number() })}
        sections={[
          {
            fields: [
              {
                type: "number",
                name: "temperature",
                label: "Temperatura",
                step: 0.1,
                precision: 2,
              },
            ],
          },
        ]}
        defaultValues={{ temperature: 0.7 }}
        onSubmit={vi.fn(async () => {})}
        submitLabel="Salvar"
      />,
    );

    expect(screen.getByLabelText("Temperatura")).toHaveValue("0,70");
  });
});

describe("campo de número sem passos", () => {
  it("controls hidden esconde os botões e o teclado segue andando de step em step", async () => {
    render(<NumberField label="Peso" step={0.5} defaultValue={2} controls="hidden" />);

    expect(screen.queryByRole("button", { name: "Aumentar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Diminuir" })).not.toBeInTheDocument();

    const input = screen.getByLabelText("Peso");
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowUp}");
    expect(input).toHaveValue("2,5");
  });
});
