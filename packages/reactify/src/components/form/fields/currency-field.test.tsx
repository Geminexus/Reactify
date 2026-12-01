import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import { KitProvider } from "../../../lib/kit-provider";

describe("campo de moeda", () => {
  it('digitar "1234,5" mostra "R$ 1.234,50" e guarda 1234.5', async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ budget: z.number() })}
        sections={[{ fields: [{ type: "currency", name: "budget", label: "Teto de custo" }] }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByLabelText("Teto de custo");
    await userEvent.type(input, "1234,5");
    await userEvent.tab();
    // O Intl separa o símbolo do número com espaço não separável.
    expect(input).toHaveValue("R$ 1.234,50");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ budget: 1234.5 });
  });

  it("segue o locale do provider e a moeda do campo", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <KitProvider locale="en-US">
        <FormBuilder
          schema={z.object({ budget: z.number() })}
          sections={[
            {
              fields: [{ type: "currency", name: "budget", label: "Budget", currency: "USD" }],
            },
          ]}
          onSubmit={onSubmit}
          submitLabel="Save"
        />
      </KitProvider>,
    );

    const input = screen.getByLabelText("Budget");
    await userEvent.type(input, "1,234.5");
    await userEvent.tab();
    expect(input).toHaveValue("$1,234.50");

    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledWith({ budget: 1234.5 });
  });

  it("apagar tudo deixa o valor vazio", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ budget: z.number().optional() })}
        sections={[{ fields: [{ type: "currency", name: "budget", label: "Teto de custo" }] }]}
        defaultValues={{ budget: 10 }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    await userEvent.clear(screen.getByLabelText("Teto de custo"));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ budget: undefined });
  });
});

describe("campo de moeda: casas da moeda e reedição", () => {
  it('"1,999" guarda 2, o mesmo valor que aparece ("R$ 2,00")', async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ budget: z.number() })}
        sections={[{ fields: [{ type: "currency", name: "budget", label: "Teto de custo" }] }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByLabelText("Teto de custo");
    await userEvent.type(input, "1,999");
    await userEvent.tab();
    expect(input).toHaveValue("R$ 2,00");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ budget: 2 });
  });

  it("ao focar, mostra o número simples para editar sem perder o milhar", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ budget: z.number() })}
        sections={[{ fields: [{ type: "currency", name: "budget", label: "Teto de custo" }] }]}
        defaultValues={{ budget: 1234.5 }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByLabelText("Teto de custo");
    expect(input).toHaveValue("R$ 1.234,50");

    await userEvent.click(input);
    expect(input).toHaveValue("1234,50");

    await userEvent.keyboard("{Backspace}{Backspace}{Backspace}9");
    await userEvent.tab();
    expect(input).toHaveValue("R$ 12.349,00");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ budget: 12349 });
  });
});
