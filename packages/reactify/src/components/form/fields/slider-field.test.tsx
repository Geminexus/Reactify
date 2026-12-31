import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import { SliderField } from "./slider-field";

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

describe("campo slider com escala logarítmica", () => {
  it("o formulário recebe o valor da escala e o leitor de tela ouve o valor, não a posição", async () => {
    const onChange = vi.fn();
    render(
      <SliderField
        label="Preço máximo"
        min={1}
        max={1000}
        scale="log"
        value={10}
        onChange={onChange}
        formatValue={(value) => `R$ ${value}`}
      />,
    );
    const thumb = screen.getByRole("slider", { hidden: true });
    expect(thumb).toHaveAttribute("aria-valuetext", "R$ 10");

    thumb.focus();
    await userEvent.keyboard("{End}");
    expect(onChange).toHaveBeenLastCalledWith(1000);
    await userEvent.keyboard("{Home}");
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it("com snap, a marca escolhida sai com o valor exato dela", async () => {
    const onChange = vi.fn();
    render(
      <SliderField
        label="Raio da entrega"
        scale="log"
        snap
        marks={[{ value: 1 }, { value: 15 }, { value: 250 }]}
        step={10}
        value={1}
        onChange={onChange}
      />,
    );
    screen.getByRole("slider", { hidden: true }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith(15);
  });
});

describe("campo slider vertical", () => {
  it("o polegar diz a orientação e as setas para cima e para baixo mudam o valor", async () => {
    const onChange = vi.fn();
    render(<SliderField label="Volume" orientation="vertical" value={50} onChange={onChange} />);
    const thumb = screen.getByRole("slider", { hidden: true });
    expect(thumb).toHaveAttribute("aria-orientation", "vertical");
    thumb.focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith(51);
  });
});
