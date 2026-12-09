import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { useConventionalField } from "./conventional";
import type { NumberFieldConfig } from "./number-field";
import { TextField } from "./text-field";

// O contrato controlado/não controlado é testado uma vez aqui, com o
// `TextField`: os demais campos usam a mesma camada.
describe("camada dos campos convencionais", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("não controlado: parte do defaultValue e avisa cada mudança", async () => {
    const onChange = vi.fn();
    render(<TextField label="Pedido" defaultValue="Pedido 12" onChange={onChange} />);

    await userEvent.type(screen.getByRole("textbox", { name: "Pedido" }), "3");

    expect(screen.getByRole("textbox", { name: "Pedido" })).toHaveValue("Pedido 123");
    expect(onChange).toHaveBeenCalledWith("Pedido 123");
  });

  it("controlado que não aceita a mudança mantém o valor", async () => {
    const onChange = vi.fn();
    render(<TextField label="Cliente" value="" onChange={onChange} />);

    await userEvent.type(screen.getByRole("textbox", { name: "Cliente" }), "x");

    expect(onChange).toHaveBeenCalledWith("x");
    expect(screen.getByRole("textbox", { name: "Cliente" })).toHaveValue("");
  });

  it("value presente e undefined já é controlado", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<TextField label="Cliente" value={undefined} />);

    rerender(<TextField label="Cliente" value="Ana" />);

    expect(screen.getByRole("textbox", { name: "Cliente" })).toHaveValue("Ana");
    expect(error).not.toHaveBeenCalled();
  });

  it("tirar o value depois de montar avisa uma vez", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<TextField label="Produto" value="Caneca" />);

    rerender(<TextField label="Produto" />);
    rerender(<TextField label="Produto" />);

    expect(error).toHaveBeenCalledTimes(1);
    expect(String(error.mock.calls[0]?.[0])).toContain("TextField.value");
  });

  it("error vazio não marca inválido; string marca e descreve", () => {
    const { rerender } = render(<TextField label="Nome" error="" />);
    expect(screen.getByRole("textbox", { name: "Nome" })).not.toHaveAttribute("aria-invalid");

    rerender(<TextField label="Nome" error={[]} />);
    expect(screen.getByRole("textbox", { name: "Nome" })).not.toHaveAttribute("aria-invalid");

    rerender(<TextField label="Nome" error="Informe o nome" />);
    const input = screen.getByRole("textbox", { name: "Nome" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(/Informe o nome/);
  });

  it("dois campos sem id têm rótulos ligados a cada um", () => {
    render(
      <>
        <TextField label="Nome" />
        <TextField label="E-mail" />
      </>,
    );

    expect(screen.getByLabelText("Nome")).not.toBe(screen.getByLabelText("E-mail"));
  });

  it("o ref chega ao input", () => {
    const ref = createRef<HTMLElement>();
    render(<TextField label="Entrega" ref={ref} />);

    expect(ref.current).toBe(screen.getByRole("textbox", { name: "Entrega" }));
  });

  it("limpar entrega undefined, como o FormBuilder; null e undefined entram como vazio", () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ value }: { value: number | null | undefined }) =>
        useConventionalField<NumberFieldConfig, number | null>(
          "number",
          { label: "Qtd", value, onChange },
          null,
        ),
      { initialProps: { value: 3 as number | null | undefined } },
    );

    result.current.onChange(undefined);
    expect(onChange).toHaveBeenCalledWith(undefined);

    rerender({ value: null });
    expect(result.current.value).toBeUndefined();

    rerender({ value: undefined });
    expect(result.current.value).toBeUndefined();
  });

  it("props nativas e eventos chegam à raiz do campo; a ref e a config, ao controle", () => {
    const onPointerEnter = vi.fn();
    const ref = createRef<HTMLElement>();
    render(
      <TextField
        label="Pedido"
        data-testid="campo-pedido"
        onPointerEnter={onPointerEnter}
        style={{ maxWidth: 320 }}
        placeholder="Número do pedido"
        ref={ref}
      />,
    );
    const root = screen.getByTestId("campo-pedido");
    const input = screen.getByRole("textbox", { name: "Pedido" });
    expect(root).toContainElement(input);
    expect(root).toHaveStyle({ maxWidth: "320px" });
    fireEvent.pointerEnter(root);
    expect(onPointerEnter).toHaveBeenCalledTimes(1);
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute("placeholder", "Número do pedido");
  });
});
