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

  it("renderItem desenha o texto, a escolha segue e o selected marca só a escolhida", async () => {
    const onChange = vi.fn();
    render(
      <RadioField
        label="Entrega"
        options={[
          { value: "normal", label: "Normal" },
          { value: "expressa", label: "Expressa" },
        ]}
        defaultValue="normal"
        onChange={onChange}
        renderItem={(option, { selected }) => (
          <span data-testid={`opcao-${option.value}`} data-escolhida={selected}>
            {option.label} (frete)
          </span>
        )}
      />,
    );
    expect(screen.getByTestId("opcao-normal")).toHaveAttribute("data-escolhida", "true");
    expect(screen.getByTestId("opcao-expressa")).toHaveAttribute("data-escolhida", "false");

    await userEvent.click(screen.getByText("Expressa (frete)"));
    expect(onChange).toHaveBeenLastCalledWith("expressa");
    expect(screen.getByTestId("opcao-expressa")).toHaveAttribute("data-escolhida", "true");

    await userEvent.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith("normal");
  });

  it("rótulo em nó com textValue é o nome; o motivo é lido como descrição", () => {
    render(
      <RadioField
        label="Entrega"
        options={[
          {
            value: "expressa",
            label: (
              <>
                Expressa <span>novo</span>
              </>
            ),
            textValue: "Expressa",
          },
          {
            value: "agendada",
            label: "Agendada",
            textValue: "Agendada",
            disabled: "Só em dias úteis",
          },
        ]}
      />,
    );
    expect(screen.getByRole("radio", { name: "Expressa" })).toBeInTheDocument();
    const locked = screen.getByRole("radio", { name: "Agendada" });
    expect(locked).toHaveAccessibleDescription("Só em dias úteis");
    expect(screen.getByText("Só em dias úteis")).toBeVisible();
  });
});
