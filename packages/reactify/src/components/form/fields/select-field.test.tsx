import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import { RadioField } from "./radio-field";
import { SelectField } from "./select-field";

const customers = [
  { id: 7, nome: "Padaria Estrela" },
  { id: 42, nome: "Mercado Sol" },
];

describe("campo select", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("valor numérico do defaultValues mostra a opção e volta número no envio", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ clienteId: z.number() })}
        sections={[
          {
            fields: [
              {
                type: "select",
                name: "clienteId",
                label: "Cliente",
                options: customers,
                optionLabel: "nome",
                optionValue: "id",
              },
            ],
          },
        ]}
        defaultValues={{ clienteId: 42 }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    expect(screen.getByRole("combobox", { name: "Cliente" })).toHaveTextContent("Mercado Sol");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ clienteId: 42 });
    const [[sent]] = onSubmit.mock.calls as unknown as [[{ clienteId: unknown }]];
    expect(typeof sent.clienteId).toBe("number");
  });

  it("valor fora das opções avisa em dev e fica vazio", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <SelectField
        name="situacao"
        label="Situação"
        options={["Aberto", "Pago"]}
        defaultValue="Cancelado"
      />,
    );

    expect(error).toHaveBeenCalledWith(
      'SelectField "situacao": o valor "Cancelado" não está nas opções.',
    );
    expect(screen.getByRole("combobox", { name: "Situação" })).toHaveTextContent(
      "Escolha uma opção",
    );
  });

  it("clearable volta a vazio", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ situacao: z.string().optional() })}
        sections={[
          {
            fields: [
              {
                type: "select",
                name: "situacao",
                label: "Situação",
                options: ["Aberto", "Pago"],
                clearable: true,
              },
            ],
          },
        ]}
        defaultValues={{ situacao: "Pago" }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.getByRole("combobox", { name: "Situação" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Limpar" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ situacao: undefined });
  });

  it("multiple guarda a lista na ordem da escolha", async () => {
    const onChange = vi.fn();
    render(
      <SelectField
        label="Situações"
        multiple
        options={["Aberto", "Pago", "Cancelado", "Estornado"]}
        onChange={onChange}
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "Situações" }));
    await userEvent.click(await screen.findByRole("option", { name: "Pago" }));
    await userEvent.click(screen.getByRole("option", { name: "Aberto" }));
    await userEvent.click(screen.getByRole("option", { name: "Estornado" }));

    expect(onChange).toHaveBeenLastCalledWith(["Pago", "Aberto", "Estornado"]);
    expect(screen.getByRole("combobox", { name: "Situações" })).toHaveTextContent(
      "Pago, Aberto +1",
    );
  });

  it("Limpar no multiple grava a lista vazia: não reprova e a barra de salvar some", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ etiquetas: z.array(z.string()) })}
        fields={[
          {
            type: "select",
            name: "etiquetas",
            label: "Etiquetas",
            multiple: true,
            clearable: true,
            options: ["Frágil", "Urgente", "Refrigerado"],
          },
        ]}
        defaultValues={{ etiquetas: [] }}
        onSubmit={onSubmit}
        submitLabel="Enviar"
        saveBar
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "Etiquetas" }));
    await userEvent.click(await screen.findByRole("option", { name: "Frágil" }));
    await userEvent.click(screen.getByRole("option", { name: "Urgente" }));
    await userEvent.keyboard("{Escape}");
    expect(
      await screen.findByRole("region", { name: "Alterações não salvas" }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));
    await waitFor(() =>
      expect(
        screen.queryByRole("region", { name: "Alterações não salvas" }),
      ).not.toBeInTheDocument(),
    );

    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ etiquetas: [] }));
    expect(screen.getByRole("combobox", { name: "Etiquetas" })).not.toHaveAttribute("aria-invalid");
  });

  it('opção 42 e opção "42" se distinguem', async () => {
    const onChange = vi.fn();
    render(
      <form aria-label="Pedido">
        <SelectField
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

    await userEvent.click(screen.getByRole("combobox", { name: "Referência" }));
    await userEvent.click(await screen.findByRole("option", { name: "Código 42" }));

    expect(onChange).toHaveBeenLastCalledWith("42");
    // O envio nativo do `<form>` leva o valor, nunca a chave interna.
    const form = screen.getByRole("form", { name: "Pedido" }) as HTMLFormElement;
    expect(new FormData(form).get("referencia")).toBe("42");
  });

  it('multiple com 42 e "42" escolhidos envia os dois sem chave repetida', () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <form aria-label="Pedido">
        <SelectField
          name="referencias"
          label="Referências"
          multiple
          options={[
            { value: 42, label: "Pedido 42" },
            { value: "42", label: "Código 42" },
          ]}
          defaultValue={[42, "42"]}
        />
      </form>,
    );

    const form = screen.getByRole("form", { name: "Pedido" }) as HTMLFormElement;
    expect(new FormData(form).getAll("referencias")).toEqual(["42", "42"]);
    const messages = error.mock.calls.map(([message]) => String(message));
    expect(messages.filter((message) => message.includes("same key"))).toEqual([]);
    error.mockRestore();
  });

  it("opção desabilitada não se escolhe", async () => {
    const onChange = vi.fn();
    render(
      <SelectField
        label="Produto"
        options={[
          { value: "can-01", label: "Caneca esmaltada" },
          { value: "lum-02", label: "Luminária de mesa", disabled: true },
        ]}
        onChange={onChange}
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "Produto" }));
    const disabled = await screen.findByRole("option", { name: "Luminária de mesa" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(disabled);

    expect(onChange).not.toHaveBeenCalled();
  });

  it("grupo nomeia as opções dele", async () => {
    render(
      <SelectField
        label="Centro de distribuição"
        options={[
          { value: "sp", label: "São Paulo", group: "Sudeste" },
          { value: "poa", label: "Porto Alegre", group: "Sul" },
          { value: "rj", label: "Rio de Janeiro", group: "Sudeste" },
        ]}
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "Centro de distribuição" }));
    const southeast = await screen.findByRole("group", { name: "Sudeste" });
    expect(
      within(southeast)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["São Paulo", "Rio de Janeiro"]);
  });

  it("radio aceita valor numérico", async () => {
    const onChange = vi.fn();
    render(
      <RadioField
        label="Prazo de entrega"
        options={[
          { value: 1, label: "1 dia útil" },
          { value: 3, label: "3 dias úteis" },
        ]}
        defaultValue={1}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("radio", { name: "1 dia útil" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "3 dias úteis" }));
    expect(onChange).toHaveBeenCalledWith(3);
  });
});
