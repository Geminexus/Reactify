import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "./form-builder";
import type { FormSection } from "./form-sections";
import { KitDefaults } from "../../lib/kit-defaults";

const customerSchema = z.object({
  nome: z.string().min(1),
  email: z.email().optional(),
  telefone: z.string().optional(),
});
type Customer = z.infer<typeof customerSchema>;

const customerSections: FormSection<Customer>[] = [
  {
    title: "Cliente",
    fields: [
      { type: "text", name: "nome", label: "Nome" },
      { type: "text", name: "email", label: "E-mail" },
      { type: "text", name: "telefone", label: "Telefone" },
    ],
  },
];

const textbox = (name: string) => screen.getByRole("textbox", { name });

describe("FormBuilder: vazio de texto", () => {
  it("e-mail opcional digitado e apagado passa e não conta como alteração", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={customerSchema}
        sections={customerSections}
        defaultValues={{ nome: "Mercado Central" }}
        onSubmit={onSubmit}
        submitLabel="Salvar cliente"
        saveBar
      />,
    );
    const bar = () => screen.queryByRole("region", { name: "Alterações não salvas" });

    await userEvent.type(textbox("E-mail"), "a");
    expect(await screen.findByRole("region", { name: "Alterações não salvas" })).toBeVisible();
    await userEvent.clear(textbox("E-mail"));
    await waitFor(() => expect(bar()).not.toBeInTheDocument());

    await userEvent.click(screen.getByRole("button", { name: "Salvar cliente" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    const [values] = onSubmit.mock.calls[0] as unknown as [Customer];
    expect(values.nome).toBe("Mercado Central");
    expect(values.email).toBeUndefined();
  });
});

describe("FormBuilder: defaultValues que muda", () => {
  it("defaultValues que chega depois preenche sem apagar o digitado", async () => {
    const view = (defaults?: Partial<Customer>) => (
      <FormBuilder
        schema={customerSchema}
        sections={customerSections}
        defaultValues={defaults}
        onSubmit={async () => {}}
      />
    );
    const { rerender } = render(view());
    expect(textbox("Nome")).toHaveValue("");

    rerender(view({ nome: "Ana" }));
    await waitFor(() => expect(textbox("Nome")).toHaveValue("Ana"));

    await userEvent.type(textbox("Telefone"), "11912345678");
    // Objeto novo, mesmo conteúdo: nada reinicia.
    rerender(view({ nome: "Ana" }));
    expect(textbox("Telefone")).toHaveValue("11912345678");

    rerender(view({ nome: "Bia" }));
    await waitFor(() => expect(textbox("Nome")).toHaveValue("Bia"));
    expect(textbox("Telefone")).toHaveValue("11912345678");
  });
});

describe("FormBuilder com loadDefaults", () => {
  it("loadDefaults mostra o esqueleto e depois os valores", async () => {
    let resolve!: (values: Partial<Customer>) => void;
    const loadDefaults = () => new Promise<Partial<Customer>>((done) => (resolve = done));
    render(
      <FormBuilder
        schema={customerSchema}
        sections={customerSections}
        loadDefaults={loadDefaults}
        onSubmit={async () => {}}
      />,
    );

    expect(screen.getByRole("status", { name: "Carregando dados" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Nome" })).not.toBeInTheDocument();

    await act(async () => resolve({ nome: "Joana Ribeiro" }));

    expect(await screen.findByRole("textbox", { name: "Nome" })).toHaveValue("Joana Ribeiro");
    expect(screen.queryByRole("status", { name: "Carregando dados" })).not.toBeInTheDocument();
  });

  it("falha do loadDefaults oferece Tentar de novo", async () => {
    const loadDefaults = vi
      .fn<() => Promise<Partial<Customer>>>()
      .mockRejectedValueOnce(new Error("rede"))
      .mockResolvedValueOnce({ nome: "Joana Ribeiro" });
    render(
      <FormBuilder
        schema={customerSchema}
        sections={customerSections}
        loadDefaults={loadDefaults}
        onSubmit={async () => {}}
      />,
    );

    await userEvent.click(await screen.findByRole("button", { name: "Tentar de novo" }));

    expect(await screen.findByRole("textbox", { name: "Nome" })).toHaveValue("Joana Ribeiro");
    expect(loadDefaults).toHaveBeenCalledTimes(2);
  });
});

describe("FormBuilder com validateOn", () => {
  const nameOnly = z.object({ nome: z.string().min(1) });
  const nameSections: FormSection<z.infer<typeof nameOnly>>[] = [
    { fields: [{ type: "text", name: "nome", label: "Nome" }] },
  ];

  it("validateOn blur mostra o erro ao sair do campo", async () => {
    render(
      <FormBuilder
        schema={nameOnly}
        sections={nameSections}
        validateOn="blur"
        onSubmit={async () => {}}
      />,
    );

    await userEvent.click(textbox("Nome"));
    expect(textbox("Nome")).not.toHaveAttribute("aria-invalid");
    await userEvent.tab();

    await waitFor(() => expect(textbox("Nome")).toHaveAttribute("aria-invalid", "true"));
  });

  it("validateOn do KitDefaults vale sem a prop", async () => {
    render(
      <KitDefaults value={{ FormBuilder: { validateOn: "change" } }}>
        <FormBuilder schema={nameOnly} sections={nameSections} onSubmit={async () => {}} />
      </KitDefaults>,
    );

    await userEvent.type(textbox("Nome"), "A");
    await userEvent.clear(textbox("Nome"));

    await waitFor(() => expect(textbox("Nome")).toHaveAttribute("aria-invalid", "true"));
  });
});

describe("FormBuilder: show com schema refinado", () => {
  it("show convive com superRefine", async () => {
    const schema = z
      .object({
        senha: z.string().min(8),
        confirmacao: z.string(),
        codigoConvite: z.string().length(6).optional(),
      })
      .superRefine((values, context) => {
        if (values.senha !== values.confirmacao) {
          context.addIssue({
            code: "custom",
            path: ["confirmacao"],
            message: "As senhas não conferem.",
          });
        }
      });
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={schema}
        sections={[
          {
            fields: [
              { type: "secret", name: "senha", label: "Senha" },
              { type: "secret", name: "confirmacao", label: "Confirmação" },
              {
                type: "text",
                name: "codigoConvite",
                label: "Código de convite",
                show: () => false,
              },
            ],
          },
        ]}
        // Inválido para o schema, mas escondido: fica fora da validação.
        defaultValues={{ codigoConvite: "12" }}
        onSubmit={onSubmit}
        submitLabel="Criar acesso"
      />,
    );

    await userEvent.type(screen.getByLabelText("Senha"), "entrega2026");
    await userEvent.type(screen.getByLabelText("Confirmação"), "entrega2025");
    await userEvent.click(screen.getByRole("button", { name: "Criar acesso" }));

    expect(await screen.findByText("As senhas não conferem.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.clear(screen.getByLabelText("Confirmação"));
    await userEvent.type(screen.getByLabelText("Confirmação"), "entrega2026");
    await userEvent.click(screen.getByRole("button", { name: "Criar acesso" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ senha: "entrega2026", confirmacao: "entrega2026" }),
    );
  });

  it("show em campo obrigatório avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <FormBuilder
        schema={z.object({ temCupom: z.boolean().optional(), cupomPedido: z.string().min(1) })}
        sections={[
          {
            fields: [
              { type: "checkbox", name: "temCupom", label: "Tenho cupom" },
              {
                type: "text",
                name: "cupomPedido",
                label: "Cupom",
                show: (values) => values.temCupom === true,
              },
            ],
          },
        ]}
        onSubmit={async () => {}}
      />,
    );

    expect(error).toHaveBeenCalledWith(
      expect.stringMatching(/FormBuilder "cupomPedido".*\.optional\(\)/),
    );
    error.mockRestore();
  });
});
