import { createRef, type ReactNode, type Ref } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder, type FormBuilderHandle } from "./form-builder";
import type { CustomFieldProps } from "./field-types";
import type { RepeatItemActions, RepeatItemContext } from "./form-sections";

// Controle próprio de quem usa o kit: lê `value` e escreve por `onChange`.
function ColorPicker({ id, value, onChange, onBlur, describedBy }: CustomFieldProps) {
  return (
    <div>
      <input
        id={id}
        readOnly
        value={typeof value === "string" ? value : ""}
        onBlur={onBlur}
        aria-describedby={describedBy}
      />
      <button type="button" onClick={() => onChange("x")}>
        Escolher x
      </button>
    </div>
  );
}

// Controle que desenha o próprio rótulo e os próprios erros.
function SelfLabeled({ id, value, onChange, error }: CustomFieldProps) {
  return (
    <div>
      <label htmlFor={id}>Apelido próprio</label>
      <input
        id={id}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
      />
      {error?.map((message) => (
        <span key={message}>Erro próprio: {message}</span>
      ))}
    </div>
  );
}

describe("FormBuilder: campo customizado", () => {
  it("o component recebe o valor e o onChange leva o novo valor ao envio", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ cor: z.string() })}
        sections={[
          { fields: [{ type: "text", name: "cor", label: "Cor", component: ColorPicker }] },
        ]}
        defaultValues={{ cor: "azul" }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    expect(screen.getByRole("textbox", { name: "Cor" })).toHaveValue("azul");
    await userEvent.click(screen.getByRole("button", { name: "Escolher x" }));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ cor: "x" }));
  });

  it("sem customErrorHandling, a ajuda e o erro do FormBuilder descrevem o controle", async () => {
    render(
      <FormBuilder
        // O vazio de texto chega `undefined`: a mensagem vai no tipo e no `min`.
        schema={z.object({ cor: z.string("Escolha uma cor.").min(1, "Escolha uma cor.") })}
        sections={[
          {
            fields: [
              {
                type: "text",
                name: "cor",
                label: "Cor",
                hint: "A cor do cartão.",
                component: ColorPicker,
              },
            ],
          },
        ]}
        defaultValues={{ cor: "" }}
        onSubmit={async () => {}}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Cor" })).toHaveAccessibleDescription(
        "A cor do cartão. Escolha uma cor.",
      ),
    );
  });

  it("com customErrorHandling, o rótulo e os erros são os do component", async () => {
    render(
      <FormBuilder
        schema={z.object({ apelido: z.string("Diga um apelido.").min(1, "Diga um apelido.") })}
        sections={[
          {
            fields: [
              {
                type: "text",
                name: "apelido",
                label: "Apelido",
                component: SelfLabeled,
                customErrorHandling: true,
              },
            ],
          },
        ]}
        defaultValues={{ apelido: "" }}
        onSubmit={async () => {}}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Erro próprio: Diga um apelido.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Apelido próprio" })).toBeInTheDocument();
    expect(screen.queryByText("Apelido")).not.toBeInTheDocument();
  });
});

describe("FormBuilder: seção repetível", () => {
  const schema = z.object({
    itens: z.array(z.object({ campo: z.string().min(1) })).min(1),
  });

  function setup(min: number, defaultValues?: z.infer<typeof schema>) {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={schema}
        sections={[
          {
            title: "Itens",
            fields: [
              {
                type: "repeat",
                name: "itens",
                min,
                fields: [{ type: "text", name: "campo", label: "Campo" }],
              },
            ],
          },
        ]}
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    return onSubmit;
  }

  it("com min 1, o único item não tem remover e Adicionar cria itens.1.campo", async () => {
    const onSubmit = setup(1);

    expect(screen.getAllByRole("textbox", { name: "Campo" })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: /Remover/ })).not.toBeInTheDocument();

    await userEvent.type(screen.getByRole("textbox", { name: "Campo" }), "a");
    await userEvent.click(screen.getByRole("button", { name: "Adicionar" }));
    const fields = screen.getAllByRole("textbox", { name: "Campo" });
    expect(fields).toHaveLength(2);
    // O foco vai para o primeiro campo do item novo.
    expect(fields[1]).toHaveFocus();
    await userEvent.type(fields[1], "b");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ itens: [{ campo: "a" }, { campo: "b" }] }),
    );
  });

  it("remover um item tira o valor dele e leva o foco ao item anterior", async () => {
    const onSubmit = setup(0, { itens: [{ campo: "a" }, { campo: "b" }] });

    await userEvent.click(screen.getByRole("button", { name: "Remover Item 2" }));

    const fields = screen.getAllByRole("textbox", { name: "Campo" });
    expect(fields).toHaveLength(1);
    expect(fields[0]).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ itens: [{ campo: "a" }] }));
  });
});

describe("FormBuilder: arquivo na seção repetível", () => {
  it("remover o item de cima com o de baixo enviando segue bloqueando o envio", async () => {
    const onSubmit = vi.fn(async () => {});
    // O envio nunca termina: o arquivo fica "enviando".
    const upload = vi.fn(() => new Promise<void>(() => {}));
    render(
      <FormBuilder
        schema={z.object({
          itens: z.array(z.object({ arquivo: z.array(z.instanceof(File)) })),
        })}
        sections={[
          {
            fields: [
              {
                type: "repeat",
                name: "itens",
                fields: [{ type: "file", name: "arquivo", label: "Anexo", upload }],
              },
            ],
          },
        ]}
        defaultValues={{ itens: [{ arquivo: [] }, { arquivo: [] }] }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    const file = new File(["x"], "nota.pdf", { type: "application/pdf" });
    const zones = screen.getAllByRole("button", { name: /Anexo/ });
    fireEvent.drop(zones[1], { dataTransfer: { files: [file], types: ["Files"] } });
    expect(await screen.findByRole("progressbar")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Remover Item 1" }));
    // O item que subiu para o índice 0 segue mostrando o envio dele.
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Espere o envio dos arquivos terminar.")).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("FormBuilder: erros empilhados", () => {
  it("campo com dois erros mostra o primeiro e +1; o selo abre o segundo", async () => {
    render(
      <FormBuilder
        schema={z.object({
          senha: z.string().min(5, "Use ao menos 5 caracteres.").regex(/\d/, "Inclua um número."),
        })}
        sections={[{ fields: [{ type: "text", name: "senha", label: "Senha" }] }]}
        defaultValues={{ senha: "ab" }}
        onSubmit={async () => {}}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    const field = screen.getByRole("textbox", { name: "Senha" });
    // O leitor de tela ouve os dois erros, não só o primeiro.
    await waitFor(() =>
      expect(field).toHaveAccessibleDescription("Use ao menos 5 caracteres. Inclua um número."),
    );
    expect(screen.getByText("Use ao menos 5 caracteres.")).toBeVisible();
    const badge = screen.getByRole("button", { name: "Mais 1 erro" });
    expect(badge).toHaveTextContent("+1");

    await userEvent.click(badge);

    const popover = await screen.findByRole("dialog");
    expect(within(popover).getByText("Inclua um número.")).toBeVisible();
  });
});

describe("FormBuilder: seções", () => {
  const schema = z.object({ nome: z.string().min(1), email: z.string().min(1) });

  function setup(onSubmit = vi.fn(async () => {})) {
    render(
      <FormBuilder
        schema={schema}
        sections={[
          {
            title: "Perfil",
            fields: [{ type: "text", name: "nome", label: "Nome" }],
            sections: [
              {
                title: "Contato",
                collapsible: true,
                fields: [{ type: "text", name: "email", label: "E-mail" }],
              },
            ],
          },
        ]}
        defaultValues={{ nome: "", email: "" }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    return { onSubmit, toggle: screen.getByRole("button", { name: "Contato" }) };
  }

  it("recolher a seção esconde os campos e mantém o valor deles no envio", async () => {
    const { onSubmit, toggle } = setup();
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Ana");
    await userEvent.type(screen.getByRole("textbox", { name: "E-mail" }), "ana@x.io");

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("textbox", { name: "E-mail" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ nome: "Ana", email: "ana@x.io" }));

    await userEvent.click(toggle);
    expect(screen.getByRole("textbox", { name: "E-mail" })).toHaveValue("ana@x.io");
  });

  it("enviar com erro numa seção recolhida a abre e leva o foco ao campo", async () => {
    const { onSubmit, toggle } = setup();
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Ana");
    await userEvent.click(toggle);

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    const email = await screen.findByRole("textbox", { name: "E-mail" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(email).toHaveFocus());
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("FormBuilder: seção repetível, item padrão e ações", () => {
  const contactSchema = z.object({
    contatos: z.array(z.object({ nome: z.string().optional(), quantidade: z.number().optional() })),
  });
  type ContactValues = z.infer<typeof contactSchema>;
  type Contact = ContactValues["contatos"][number];

  function setupContacts({
    newItem,
    sortable,
    defaultValues,
    renderItemActions,
    renderItemTitle,
    formRef,
    onSubmit = vi.fn(async () => {}),
  }: {
    newItem?: Partial<Contact> | (() => Partial<Contact>);
    sortable?: boolean;
    defaultValues?: ContactValues;
    renderItemActions?: (ctx: RepeatItemActions<Contact>) => ReactNode;
    renderItemTitle?: (ctx: RepeatItemContext<Contact>) => ReactNode;
    formRef?: Ref<FormBuilderHandle<ContactValues>>;
    onSubmit?: (values: ContactValues) => Promise<void>;
  } = {}) {
    const view = (values?: ContactValues) => (
      <FormBuilder
        schema={contactSchema}
        formRef={formRef}
        sections={[
          {
            fields: [
              {
                type: "repeat",
                name: "contatos",
                addLabel: "Adicionar contato",
                newItem,
                sortable,
                renderItemTitle: renderItemTitle ?? ((ctx) => `Contato ${ctx.index + 1}`),
                renderItemActions,
                fields: [
                  { type: "text", name: "nome", label: "Nome" },
                  { type: "number", name: "quantidade", label: "Quantidade" },
                ],
              },
            ],
          },
        ]}
        defaultValues={values}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />
    );
    const utils = render(view(defaultValues));
    return { ...utils, onSubmit, view };
  }

  it("newItem dá os valores do item novo", async () => {
    const newItem = vi.fn(() => ({ quantidade: 1 }));
    const { onSubmit } = setupContacts({ newItem, defaultValues: { contatos: [{ nome: "Ana" }] } });
    expect(newItem).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Adicionar contato" }));
    await userEvent.click(screen.getByRole("button", { name: "Adicionar contato" }));

    expect(newItem).toHaveBeenCalledTimes(2);
    const quantities = screen.getAllByRole("textbox", { name: "Quantidade" });
    expect(quantities).toHaveLength(3);
    expect(quantities[1]).toHaveValue("1");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        contatos: [{ nome: "Ana" }, { quantidade: 1 }, { quantidade: 1 }],
      }),
    );
  });

  it("newItem objeto não divide a referência entre itens, e initialCount o usa", () => {
    const newItem = { quantidade: 2 };
    const handle = createRef<FormBuilderHandle<ContactValues>>();
    render(
      <FormBuilder
        schema={contactSchema}
        formRef={handle}
        sections={[
          {
            fields: [
              {
                type: "repeat",
                name: "contatos",
                initialCount: 2,
                newItem,
                fields: [{ type: "number", name: "quantidade", label: "Quantidade" }],
              },
            ],
          },
        ]}
        onSubmit={async () => {}}
      />,
    );
    const { contatos } = handle.current!.getValues();
    expect(contatos).toEqual([{ quantidade: 2 }, { quantidade: 2 }]);
    expect(contatos[0]).not.toBe(contatos[1]);
    expect(contatos[0]).not.toBe(newItem);
  });

  it("adicionar e remover um item volta o formulário a não alterado", async () => {
    const handle = createRef<FormBuilderHandle<ContactValues>>();
    setupContacts({
      formRef: handle,
      newItem: () => ({ nome: "" }),
      defaultValues: { contatos: [{ nome: "Ana" }] },
    });
    expect(handle.current!.isDirty()).toBe(false);

    await userEvent.click(screen.getByRole("button", { name: "Adicionar contato" }));
    expect(handle.current!.isDirty()).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Remover Contato 2" }));

    expect(handle.current!.isDirty()).toBe(false);
  });

  it("trocar o array do defaultValues não conta como alteração", async () => {
    const handle = createRef<FormBuilderHandle<ContactValues>>();
    const { rerender, view } = setupContacts({
      formRef: handle,
      defaultValues: { contatos: [{ nome: "Ana" }] },
    });

    rerender(view({ contatos: [{ nome: "Ana" }, { nome: "Bia" }] }));

    await waitFor(() => expect(screen.getAllByRole("textbox", { name: "Nome" })).toHaveLength(2));
    expect(handle.current!.isDirty()).toBe(false);
  });

  it("duplicar copia o item logo depois dele", async () => {
    const { onSubmit } = setupContacts({
      defaultValues: { contatos: [{ nome: "Ana" }, { nome: "Bia" }] },
      renderItemActions: ({ duplicate }) => (
        <button type="button" onClick={duplicate}>
          Duplicar
        </button>
      ),
    });

    await userEvent.click(screen.getAllByRole("button", { name: "Duplicar" })[0]);

    const fields = screen.getAllByRole("textbox", { name: "Nome" });
    expect(fields.map((field) => (field as HTMLInputElement).value)).toEqual(["Ana", "Ana", "Bia"]);
    expect(fields[1]).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        contatos: [{ nome: "Ana" }, { nome: "Ana" }, { nome: "Bia" }],
      }),
    );
  });

  it("sortable sobe o item e o foco vai junto", async () => {
    const { onSubmit } = setupContacts({
      sortable: true,
      defaultValues: { contatos: [{ nome: "Ana" }, { nome: "Bia" }] },
    });
    expect(screen.queryByRole("button", { name: "Mover Contato 1 para cima" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Mover Contato 2 para baixo" })).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Mover Contato 2 para cima" }));

    const fields = screen.getAllByRole("textbox", { name: "Nome" });
    expect(fields.map((field) => (field as HTMLInputElement).value)).toEqual(["Bia", "Ana"]);
    // O foco segue o item que subiu (agora o primeiro).
    const group = fields[0].closest('[role="group"]') as HTMLElement;
    expect(group).toContainElement(document.activeElement as HTMLElement);
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ contatos: [{ nome: "Bia" }, { nome: "Ana" }] }),
    );
  });

  it("remover usa o título do item no nome", () => {
    setupContacts({ defaultValues: { contatos: [{ nome: "Ana" }, { nome: "Bia" }] } });
    expect(screen.getByRole("button", { name: "Remover Contato 1" })).toBeInTheDocument();
  });

  it("sem renderItemTitle de texto, o nome usa o título padrão", () => {
    setupContacts({
      renderItemTitle: () => <strong>Ana</strong>,
      defaultValues: { contatos: [{ nome: "Ana" }] },
    });
    expect(screen.getByRole("button", { name: "Remover Item 1" })).toBeInTheDocument();
  });

  it("renderItemActions recebe o item", async () => {
    const copy = vi.fn();
    setupContacts({
      defaultValues: { contatos: [{ nome: "Ana" }] },
      renderItemActions: ({ item }) => (
        <button type="button" onClick={() => copy(item.nome)}>
          Copiar nome
        </button>
      ),
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "x");
    await userEvent.click(screen.getByRole("button", { name: "Copiar nome" }));

    expect(copy).toHaveBeenCalledWith("Anax");
  });
});

describe("FormBuilder: duplicar e ações do item", () => {
  const schema = z.object({
    contatos: z.array(z.object({ nome: z.string().optional() })),
  });
  type Values = z.infer<typeof schema>;

  function setup({
    disabled,
    formRef,
  }: { disabled?: boolean; formRef?: Ref<FormBuilderHandle<Values>> } = {}) {
    render(
      <FormBuilder
        schema={schema}
        formRef={formRef}
        disabled={disabled}
        sections={[
          {
            fields: [
              {
                type: "repeat",
                name: "contatos",
                renderItemActions: ({ duplicate, move, remove }) => (
                  <>
                    <button type="button" onClick={duplicate}>
                      Duplicar
                    </button>
                    <button type="button" onClick={() => move(1)}>
                      Descer
                    </button>
                    <button type="button" onClick={remove}>
                      Tirar
                    </button>
                  </>
                ),
                fields: [{ type: "text", name: "nome", label: "Nome" }],
              },
            ],
          },
        ]}
        defaultValues={{ contatos: [{ nome: "Ana" }, { nome: "Bia" }] }}
        onSubmit={async () => {}}
      />,
    );
  }

  it("duplicar e remover a cópia volta o formulário a não alterado", async () => {
    const handle = createRef<FormBuilderHandle<Values>>();
    setup({ formRef: handle });

    await userEvent.click(screen.getAllByRole("button", { name: "Duplicar" })[0]);
    expect(handle.current!.isDirty()).toBe(true);
    await userEvent.click(screen.getAllByRole("button", { name: "Tirar" })[1]);

    expect(handle.current!.isDirty()).toBe(false);
  });

  it("com o formulário desabilitado, duplicar, mover e remover não fazem nada", async () => {
    const handle = createRef<FormBuilderHandle<Values>>();
    setup({ disabled: true, formRef: handle });
    const before = structuredClone(handle.current!.getValues());

    // Uma ação por vez: juntas, duplicar, mover e tirar se anulariam.
    for (const name of ["Duplicar", "Descer", "Tirar"]) {
      fireEvent.click(screen.getAllByRole("button", { name })[0]);
      expect(handle.current!.getValues()).toEqual(before);
    }
  });

  it("duplicar um item com arquivo leva só o que já está no servidor", async () => {
    const handle = createRef<FormBuilderHandle<FileValues>>();
    const existing = { name: "nota.pdf", url: "https://exemplo.test/nota.pdf" };
    const pending = new File(["x"], "novo.pdf", { type: "application/pdf" });
    const fileSchema = z.object({
      itens: z.array(z.object({ anexo: z.array(z.any()).optional() })),
    });
    type FileValues = z.infer<typeof fileSchema>;
    render(
      <FormBuilder
        schema={fileSchema}
        formRef={handle}
        sections={[
          {
            fields: [
              {
                type: "repeat",
                name: "itens",
                renderItemActions: ({ duplicate }: RepeatItemActions<unknown>) => (
                  <button type="button" onClick={duplicate}>
                    Duplicar
                  </button>
                ),
                fields: [{ type: "file", name: "anexo", label: "Anexo", upload: async () => {} }],
              },
            ],
          },
        ]}
        defaultValues={{ itens: [{ anexo: [existing, pending] }] }}
        onSubmit={async () => {}}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Duplicar" }));

    const { itens } = handle.current!.getValues();
    expect(itens).toHaveLength(2);
    expect(itens[1].anexo).toEqual([existing]);
  });
});
