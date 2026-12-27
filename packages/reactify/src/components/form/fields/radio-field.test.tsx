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

describe("campo radio em cartões", () => {
  it("expõe a forma, o lado do botão, a escolha e a descrição", async () => {
    render(
      <RadioField
        label="Entrega"
        layout="cards"
        indicatorPlacement="start"
        defaultValue="padrao"
        options={[
          { value: "padrao", label: "Padrão", description: "Até 5 dias úteis" },
          { value: "expressa", label: "Expressa", description: "Em 24 horas" },
        ]}
      />,
    );
    // O `<label>` envolve título e descrição: o nome lê os dois.
    const radio = screen.getByRole("radio", { name: /^Expressa/ });
    expect(screen.getByText("Em 24 horas")).toBeVisible();
    const root = radio.closest("[data-layout]");
    expect(root).toHaveAttribute("data-layout", "cards");
    expect(root).toHaveAttribute("data-indicator-placement", "start");

    await userEvent.click(screen.getByText("Em 24 horas"));
    expect(radio).toBeChecked();
    expect(radio.closest("[data-slot=radio-field-option]")).toHaveAttribute("data-checked");
    expect(
      screen.getByRole("radio", { name: /^Padrão/ }).closest("[data-slot=radio-field-option]"),
    ).not.toHaveAttribute("data-checked");
  });

  it("leva classNames.control ao role=radio de cada opção", () => {
    render(
      <RadioField
        label="Canal"
        options={["Loja", "Balcão"]}
        defaultValue="Loja"
        classNames={{ control: "meu-circulo" }}
      />,
    );
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(2);
    for (const radio of radios) expect(radio).toHaveClass("meu-circulo");
    expect(document.querySelector("[data-slot=radio-group-dot]")).not.toBeNull();
  });
});

describe("campo radio em cartões", () => {
  it("desenha o icon da opção antes do rótulo, como na lista", () => {
    render(
      <RadioField
        label="Forma de entrega"
        layout="cards"
        options={[
          { value: "pickup", label: "Retirada", icon: <svg data-testid="icon-pickup" /> },
          { value: "delivery", label: "Entrega", icon: <svg data-testid="icon-delivery" /> },
        ]}
      />,
    );
    const option = screen.getByRole("radio", { name: "Retirada" }).closest("label");
    expect(option).toContainElement(screen.getByTestId("icon-pickup"));
    expect(screen.getByTestId("icon-delivery")).toBeInTheDocument();
  });
});
