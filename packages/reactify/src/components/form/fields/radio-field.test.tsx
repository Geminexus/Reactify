import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { RadioField } from "./radio-field";

describe("campo radio", () => {
  it('opção 42 e opção "42" se distinguem', async () => {
    const onChange = vi.fn();
    render(
      <form aria-label="Pedido">
        <RadioField
          name="referencia"
          label="Referência"
          options={[
            { value: 42, label: "Pedido 42" },
            { value: "42", label: "Código 42" },
          ]}
          onChange={onChange}
        />
      </form>,
    );

    await userEvent.click(screen.getByRole("radio", { name: "Código 42" }));
    expect(onChange).toHaveBeenLastCalledWith("42");
    expect(screen.getByRole("radio", { name: "Código 42" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Pedido 42" })).not.toBeChecked();
    // O envio nativo do `<form>` leva o valor, nunca a chave interna.
    const form = screen.getByRole("form", { name: "Pedido" }) as HTMLFormElement;
    expect(new FormData(form).get("referencia")).toBe("42");

    await userEvent.click(screen.getByRole("radio", { name: "Pedido 42" }));
    expect(onChange).toHaveBeenLastCalledWith(42);
    expect(screen.getByRole("radio", { name: "Código 42" })).not.toBeChecked();
  });
});
