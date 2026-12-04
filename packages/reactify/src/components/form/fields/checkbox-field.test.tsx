import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CheckboxField } from "./checkbox-field";

const channels = [
  { value: "email", label: "E-mail" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push", disabled: true },
];

describe("campo checkbox", () => {
  it("checkbox com options guarda a lista marcada", async () => {
    const onChange = vi.fn();
    render(<CheckboxField label="Avisos por" options={channels} onChange={onChange} />);

    const group = screen.getByRole("group", { name: "Avisos por" });
    expect(group).toBeInTheDocument();

    await userEvent.click(screen.getByRole("checkbox", { name: "E-mail" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "SMS" }));
    expect(onChange).toHaveBeenLastCalledWith(["email", "sms"]);

    await userEvent.click(screen.getByRole("checkbox", { name: "E-mail" }));
    expect(onChange).toHaveBeenLastCalledWith(["sms"]);
  });

  it("marcar uma opção mantém o valor que está fora das opções", async () => {
    // O valor solto avisa em dev; aqui o que importa é ele não sumir.
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const onChange = vi.fn();
    render(
      <CheckboxField
        label="Etapas"
        options={["a", "b"]}
        value={["arquivado", "a"]}
        onChange={onChange}
      />,
    );

    await userEvent.click(screen.getByRole("checkbox", { name: "b" }));

    expect(onChange).toHaveBeenLastCalledWith(["arquivado", "a", "b"]);
    error.mockRestore();
  });

  it('opção 42 e opção "42" se distinguem', async () => {
    const onChange = vi.fn();
    render(
      <form aria-label="Pedido">
        <CheckboxField
          name="referencias"
          label="Referências"
          options={[
            { value: 42, label: "Pedido 42" },
            { value: "42", label: "Código 42" },
          ]}
          onChange={onChange}
        />
      </form>,
    );

    await userEvent.click(screen.getByRole("checkbox", { name: "Código 42" }));
    expect(onChange).toHaveBeenLastCalledWith(["42"]);
    expect(screen.getByRole("checkbox", { name: "Pedido 42" })).not.toBeChecked();
    // O envio nativo do `<form>` leva o valor, nunca a chave interna.
    const form = screen.getByRole("form", { name: "Pedido" }) as HTMLFormElement;
    expect(new FormData(form).getAll("referencias")).toEqual(["42"]);

    await userEvent.click(screen.getByRole("checkbox", { name: "Pedido 42" }));
    expect(onChange).toHaveBeenLastCalledWith([42, "42"]);
  });

  it("opção desabilitada não se marca", async () => {
    const onChange = vi.fn();
    render(<CheckboxField label="Avisos por" options={channels} onChange={onChange} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Push" }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("sem options segue sim ou não", async () => {
    const onChange = vi.fn();
    render(<CheckboxField label="Com nota fiscal" onChange={onChange} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Com nota fiscal" }));

    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("campo checkbox: avisos", () => {
  it("inline sem options avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<CheckboxField label="Com nota" name="invoiceInline" inline />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining('CheckboxField "invoiceInline"'));
    error.mockRestore();
  });
});
