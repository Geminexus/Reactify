import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormSections } from "./form-builder";
import type { FormSection } from "./form-sections";

const customerSchema = z.object({
  nome: z.string().min(1, "Informe o nome"),
  observacao: z.string(),
  cidade: z.string().min(1, "Informe a cidade"),
  contatos: z.array(
    z.object({
      nome: z.string().min(1, "Informe o contato"),
      email: z.string(),
      tipo: z.string(),
    }),
  ),
});
type Customer = z.infer<typeof customerSchema>;

const sections: FormSection<Customer>[] = [
  {
    title: "Dados do cliente",
    fields: [
      { type: "text", name: "nome", label: "Nome" },
      { type: "textarea", name: "observacao", label: "Observação" },
    ],
  },
  {
    title: "Endereço",
    defaultOpen: false,
    fields: [{ type: "text", name: "cidade", label: "Cidade" }],
  },
  {
    title: "Contatos",
    fields: [
      {
        type: "repeat",
        name: "contatos",
        addLabel: "Adicionar contato",
        newItem: { tipo: "comercial" },
        fields: [
          { type: "text", name: "nome", label: "Contato" },
          { type: "text", name: "email", label: "E-mail" },
        ],
      },
    ],
  },
];

/** O cadastro de cliente do app: o `useForm` e o botão são dele. */
function CustomerForm({
  defaultValues,
  onSubmit,
  disabled,
}: {
  defaultValues: Customer;
  onSubmit: (values: Customer) => void;
  disabled?: boolean;
}) {
  const form = useForm<Customer>({
    resolver: zodResolver(customerSchema),
    defaultValues,
    disabled,
  });
  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FormSections form={form} sections={sections} />
      <button type="submit">Cadastrar</button>
    </form>
  );
}

const filled: Customer = { nome: "", observacao: "", cidade: "Recife", contatos: [] };

describe("FormSections", () => {
  it("os campos escrevem no form do app", async () => {
    const onSubmit = vi.fn();
    render(<CustomerForm defaultValues={filled} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Ana Souza");
    const note = screen.getByRole("textbox", { name: "Observação" });
    await userEvent.type(note, "x");
    await userEvent.clear(note);
    await userEvent.click(screen.getByRole("button", { name: "Cadastrar" }));

    // O vazio de texto fica `""`, como o app o declarou: o kit não normaliza.
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        { nome: "Ana Souza", observacao: "", cidade: "Recife", contatos: [] },
        expect.anything(),
      ),
    );
  });

  it("enviar com erro foca o primeiro campo e abre a seção recolhida", async () => {
    const onSubmit = vi.fn();
    render(
      <CustomerForm
        defaultValues={{ ...filled, nome: "Ana Souza", cidade: "" }}
        onSubmit={onSubmit}
      />,
    );
    const toggle = screen.getByRole("button", { name: "Endereço" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(screen.getByRole("button", { name: "Cadastrar" }));

    await waitFor(() => expect(toggle).toHaveAttribute("aria-expanded", "true"));
    const city = screen.getByRole("textbox", { name: "Cidade" });
    await waitFor(() => expect(city).toHaveFocus());
    expect(city).toHaveAccessibleDescription(/Informe a cidade/);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("repetível adiciona itens no array do app", async () => {
    const onSubmit = vi.fn();
    render(<CustomerForm defaultValues={{ ...filled, nome: "Ana Souza" }} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole("button", { name: "Adicionar contato" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Contato" }), "Marina Lopes");
    await userEvent.type(screen.getByRole("textbox", { name: "E-mail" }), "marina@loja.com");
    await userEvent.click(screen.getByRole("button", { name: "Cadastrar" }));

    // O item novo é o `newItem`, com a chave de cada campo.
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          contatos: [{ nome: "Marina Lopes", email: "marina@loja.com", tipo: "comercial" }],
        }),
        expect.anything(),
      ),
    );
  });

  it("item novo sem tocar no texto opcional envia o vazio como string", async () => {
    const onSubmit = vi.fn();
    render(<CustomerForm defaultValues={{ ...filled, nome: "Ana Souza" }} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole("button", { name: "Adicionar contato" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Contato" }), "Marina Lopes");
    await userEvent.click(screen.getByRole("button", { name: "Cadastrar" }));

    // O texto que falta no `newItem` nasce `""`: o `z.string()` do app aceita.
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          contatos: [{ nome: "Marina Lopes", email: "", tipo: "comercial" }],
        }),
        expect.anything(),
      ),
    );
    expect(screen.getByRole("textbox", { name: "E-mail" })).not.toHaveAccessibleDescription();
  });

  it("o disabled do useForm do app desabilita os campos", () => {
    render(<CustomerForm defaultValues={filled} onSubmit={vi.fn()} disabled />);

    expect(screen.getByRole("textbox", { name: "Nome" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Adicionar contato" })).toBeDisabled();
  });
});
