import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";

const marks = [{ value: 0 }, { value: 25 }, { value: 50 }];

describe("campo slider com marcas e snap", () => {
  it("a seta direita salta de uma marca para a próxima e o envio leva a marca", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ level: z.number() })}
        sections={[
          {
            fields: [{ type: "slider", name: "level", label: "Nível", marks, snap: true }],
          },
        ]}
        defaultValues={{ level: 0 }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    // O Base UI esconde o polegar até medir o layout, que o jsdom não tem.
    const thumb = screen.getByRole("slider", { hidden: true });
    thumb.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(thumb).toHaveValue("25");

    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(thumb).toHaveValue("50");

    await userEvent.keyboard("{ArrowLeft}");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ level: 25 });
  });
});

describe("campo slider em intervalo", () => {
  const schema = z.object({
    window: z.tuple([z.number(), z.number()]).refine(([from, to]) => from <= to),
  });

  it("tem um polegar nomeado para cada ponta e o envio leva o par", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={schema}
        sections={[{ fields: [{ type: "slider", name: "window", label: "Janela", range: true }] }]}
        defaultValues={{ window: [10, 40] }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    // O jsdom não mede o layout e o Base UI esconde o polegar; o nome sai pelo aria-label.
    const min = screen.getByLabelText("Mínimo");
    expect(screen.getByLabelText("Máximo")).toHaveValue("40");

    min.focus();
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).toHaveBeenCalledWith({ window: [11, 40] });
  });
});

describe("campo slider com snap e valor fora das marcas", () => {
  const renderSnap = (level: number | undefined) =>
    render(
      <FormBuilder
        schema={z.object({ level: z.number().optional() })}
        sections={[
          { fields: [{ type: "slider", name: "level", label: "Nível", marks, snap: true }] },
        ]}
        defaultValues={{ level }}
        onSubmit={vi.fn(async () => {})}
        submitLabel="Salvar"
      />,
    );

  it("um valor inicial fora das marcas falha explícito, com o valor na mensagem", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderSnap(40)).toThrow(/40.*\[0, 25, 50\]/);
    error.mockRestore();
  });

  it("um valor inicial numa marca anda para a marca seguinte", async () => {
    renderSnap(25);
    const thumb = screen.getByRole("slider", { hidden: true });
    thumb.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(thumb).toHaveValue("50");
  });
});

describe("campo slider com erro no envio", () => {
  it("envio com erro leva o foco ao slider", async () => {
    render(
      <FormBuilder
        schema={z.object({ desconto: z.number() })}
        sections={[{ fields: [{ type: "slider", name: "desconto", label: "Desconto" }] }]}
        onSubmit={vi.fn(async () => {})}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(screen.getByRole("slider", { hidden: true })).toHaveFocus();
  });
});
