import { createRef, useEffect, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder, type FormBuilderHandle } from "./form-builder";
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

  it("defaultValues que muda com campo editado não faz o onDirtyChange oscilar", async () => {
    const onDirtyChange = vi.fn();
    const view = (defaults: Partial<Customer>) => (
      <FormBuilder
        schema={customerSchema}
        sections={customerSections}
        defaultValues={defaults}
        onDirtyChange={onDirtyChange}
        onSubmit={async () => {}}
      />
    );
    const { rerender } = render(view({ nome: "Ana" }));
    await userEvent.type(textbox("Telefone"), "11912345678");
    expect(onDirtyChange.mock.calls).toEqual([[true]]);

    rerender(view({ nome: "Bia" }));
    await waitFor(() => expect(textbox("Nome")).toHaveValue("Bia"));

    expect(onDirtyChange.mock.calls).toEqual([[true]]);
    expect(textbox("Telefone")).toHaveValue("11912345678");
  });

  it("base escrita de fora e defaultValues novo no mesmo commit, sem render no meio, ficam os dois", async () => {
    const formRef = createRef<FormBuilderHandle<Customer>>();
    let advance = () => {};
    // Escreve na base pelo `formRef` no efeito do mesmo commit em que o
    // `defaultValues` muda: o efeito do formulário vem logo depois, sem o
    // render que atualizaria o `formState` (o retrato da base ficaria velho).
    function BaseWriter({ step }: { step: number }) {
      useEffect(() => {
        if (step === 1) formRef.current?.setValues({ telefone: "11912345678" }, { dirty: false });
      }, [step]);
      return null;
    }
    function Parent() {
      const [step, setStep] = useState(0);
      advance = () => setStep(1);
      return (
        <>
          <BaseWriter step={step} />
          <FormBuilder
            schema={customerSchema}
            sections={customerSections}
            defaultValues={{ nome: step === 0 ? "Ana" : "Bia" }}
            formRef={formRef}
            onSubmit={async () => {}}
          />
        </>
      );
    }
    render(<Parent />);

    act(() => advance());

    await waitFor(() => expect(textbox("Nome")).toHaveValue("Bia"));
    expect(textbox("Telefone")).toHaveValue("11912345678");
    expect(formRef.current!.isDirty()).toBe(false);
  });

  it("base escrita de fora na montagem vale para a troca seguinte de defaultValues", async () => {
    const formRef = createRef<FormBuilderHandle<Customer>>();
    // Um irmão antes do formulário escreve na base no efeito de montagem, que
    // roda antes dos efeitos do próprio formulário.
    function BaseWriter() {
      useEffect(() => {
        formRef.current?.setValues({ telefone: "11912345678" }, { dirty: false });
      }, []);
      return null;
    }
    const view = (nome: string) => (
      <>
        <BaseWriter />
        <FormBuilder
          schema={customerSchema}
          sections={customerSections}
          defaultValues={{ nome }}
          formRef={formRef}
          onSubmit={async () => {}}
        />
      </>
    );
    const { rerender } = render(view("Ana"));

    rerender(view("Bia"));

    await waitFor(() => expect(textbox("Nome")).toHaveValue("Bia"));
    expect(textbox("Telefone")).toHaveValue("11912345678");
    expect(formRef.current!.isDirty()).toBe(false);
  });

  it("defaultValues que passa a valer o que a pessoa digitou deixa de contar como alteração", async () => {
    const onDirtyChange = vi.fn();
    const view = (defaults: Partial<Customer>) => (
      <FormBuilder
        schema={customerSchema}
        sections={customerSections}
        defaultValues={defaults}
        onDirtyChange={onDirtyChange}
        onSubmit={async () => {}}
      />
    );
    const { rerender } = render(view({ nome: "Ana" }));
    await userEvent.type(textbox("Telefone"), "11912345678");

    rerender(view({ nome: "Ana", telefone: "11912345678" }));

    await waitFor(() => expect(onDirtyChange).toHaveBeenLastCalledWith(false));
  });

  const orderSchema = z.object({
    nome: z.string().min(1),
    telefone: z.string().optional(),
    entrega: z.date().optional(),
  });
  type Order = z.infer<typeof orderSchema>;
  const orderSections: FormSection<Order>[] = [
    {
      fields: [
        { type: "text", name: "nome", label: "Nome" },
        { type: "text", name: "telefone", label: "Telefone" },
        { type: "date", name: "entrega", label: "Entrega" },
      ],
    },
  ];

  it("objeto igual, com Date recriado, não reinicia a base escrita de fora", async () => {
    const formRef = createRef<FormBuilderHandle<Order>>();
    const view = () => (
      <FormBuilder
        schema={orderSchema}
        sections={orderSections}
        // Conteúdo igual, objetos novos a cada render (o `Date` também).
        defaultValues={{ nome: "Ana", entrega: new Date(2026, 4, 20) }}
        formRef={formRef}
        onSubmit={async () => {}}
      />
    );
    const { rerender } = render(view());
    expect(textbox("Entrega")).toHaveValue("20/05/2026");

    act(() => formRef.current?.setValues({ entrega: new Date(2026, 5, 1) }, { dirty: false }));
    expect(textbox("Entrega")).toHaveValue("01/06/2026");

    rerender(view());
    rerender(view());
    expect(textbox("Entrega")).toHaveValue("01/06/2026");
  });

  it("valor do loadDefaults fica quando o defaultValues do pai muda em outra chave", async () => {
    const loadDefaults = async () => ({ nome: "Joana Ribeiro" });
    const view = (telefone?: string) => (
      <FormBuilder
        schema={orderSchema}
        sections={orderSections}
        defaultValues={{ telefone }}
        loadDefaults={loadDefaults}
        onSubmit={async () => {}}
      />
    );
    const { rerender } = render(view());
    expect(await screen.findByRole("textbox", { name: "Nome" })).toHaveValue("Joana Ribeiro");

    rerender(view());
    rerender(view("11912345678"));

    await waitFor(() => expect(textbox("Telefone")).toHaveValue("11912345678"));
    expect(textbox("Nome")).toHaveValue("Joana Ribeiro");
  });

  it("erro do envio sobrevive a um rerender do pai com defaultValues inline", async () => {
    const view = (telefone?: string) => (
      <FormBuilder
        schema={orderSchema}
        sections={orderSections}
        defaultValues={{ nome: "", telefone }}
        onSubmit={async () => {}}
        submitLabel="Salvar pedido"
      />
    );
    const { rerender } = render(view());
    await userEvent.click(screen.getByRole("button", { name: "Salvar pedido" }));
    await waitFor(() => expect(textbox("Nome")).toHaveAttribute("aria-invalid", "true"));

    rerender(view());
    rerender(view("11912345678"));

    await waitFor(() => expect(textbox("Telefone")).toHaveValue("11912345678"));
    expect(textbox("Nome")).toHaveAttribute("aria-invalid", "true");
  });

  it("new Date() inline a cada render não reinicia nem entra em laço", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    let tick = 0;
    // Cada render do pai cria outro instante, como `new Date()` inline.
    const now = () => new Date(2026, 4, 20, 10, 0, tick++);
    let rerenderParent = () => {};
    function Parent() {
      const [renders, setRenders] = useState(0);
      rerenderParent = () => setRenders((count) => count + 1);
      // Renders seguidos do pai, sem ação da pessoa.
      useEffect(() => {
        if (renders < 4) setRenders(renders + 1);
      }, [renders]);
      return (
        <FormBuilder
          schema={orderSchema}
          sections={orderSections}
          defaultValues={{ nome: "", entrega: now() }}
          onSubmit={async () => {}}
          submitLabel="Salvar pedido"
        />
      );
    }
    render(<Parent />);
    await userEvent.type(textbox("Telefone"), "11912345678");
    await userEvent.click(screen.getByRole("button", { name: "Salvar pedido" }));
    await waitFor(() => expect(textbox("Nome")).toHaveAttribute("aria-invalid", "true"));

    // Outros renders do pai, depois do envio: o erro e o digitado ficam.
    await act(async () => rerenderParent());
    expect(textbox("Nome")).toHaveAttribute("aria-invalid", "true");
    expect(textbox("Telefone")).toHaveValue("11912345678");
    expect(error).not.toHaveBeenCalledWith(expect.stringMatching(/Maximum update depth/));
    error.mockRestore();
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
