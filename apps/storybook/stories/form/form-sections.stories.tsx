import type { ComponentType } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { z } from "zod";

import { Alert } from "@geminexus/reactify/components/feedback/alert/alert";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import {
  FormSections,
  type FormSectionsProps,
} from "@geminexus/reactify/components/form/form-builder";
import type { FormSection } from "@geminexus/reactify/components/form/form-sections";
import preview from "../../.storybook/preview";

// O schema e o `useForm` são do app: o kit só desenha os campos.
const customerSchema = z.object({
  name: z.string().min(1, "Informe o nome do cliente."),
  document: z.string().min(1, "Informe o CNPJ."),
  email: z.email("Informe um e-mail válido."),
  phone: z.string(),
  zip: z.string(),
  city: z.string().min(1, "Informe a cidade da entrega."),
  notes: z.string(),
  contacts: z.array(
    z.object({
      name: z.string().min(1, "Informe o nome do contato."),
      email: z.string(),
      role: z.string(),
    }),
  ),
});
type Customer = z.infer<typeof customerSchema>;

const emptyCustomer: Customer = {
  name: "",
  document: "",
  email: "",
  phone: "",
  zip: "",
  city: "",
  notes: "",
  contacts: [],
};

const savedCustomer: Customer = {
  name: "Papelaria Ponto Final Ltda.",
  document: "12.345.678/0001-90",
  email: "compras@pontofinal.com.br",
  phone: "(81) 3222-4810",
  zip: "50030-230",
  city: "Recife",
  notes: "Entregas só pela manhã, na doca dos fundos.",
  contacts: [
    { name: "Marina Lopes", email: "marina@pontofinal.com.br", role: "Compras" },
    { name: "Rafael Antunes", email: "rafael@pontofinal.com.br", role: "Financeiro" },
  ],
};

const customerSections: FormSection<Customer>[] = [
  {
    title: "Dados do cliente",
    fields: [
      { type: "text", name: "name", label: "Razão social", colSpan: 8 },
      { type: "text", name: "document", label: "CNPJ", mask: "cnpj", colSpan: 4 },
      { type: "text", name: "email", label: "E-mail de compras", colSpan: 6 },
      { type: "text", name: "phone", label: "Telefone", mask: "phone", colSpan: 6 },
    ],
  },
  {
    title: "Endereço de entrega",
    description: "Para onde vão os pedidos.",
    defaultOpen: false,
    fields: [
      { type: "text", name: "zip", label: "CEP", mask: "cep", colSpan: 4 },
      { type: "text", name: "city", label: "Cidade", colSpan: 8 },
      { type: "textarea", name: "notes", label: "Instruções de entrega" },
    ],
  },
  {
    title: "Contatos",
    fields: [
      {
        type: "repeat",
        name: "contacts",
        addLabel: "Adicionar contato",
        newItem: { role: "Compras" },
        renderItemTitle: ({ index, item }) => item.name || `Contato ${index + 1}`,
        fields: [
          { type: "text", name: "name", label: "Nome", colSpan: 6 },
          { type: "text", name: "email", label: "E-mail", colSpan: 6 },
        ],
      },
    ],
  },
];

const saveCustomer = fn();

type CustomerFormArgs = Omit<FormSectionsProps<Customer>, "form"> & {
  defaultValues?: Customer;
};

/** O formulário do app: o `useForm`, o `<form>` e os botões são dele. */
function CustomerForm({ defaultValues = emptyCustomer, ...props }: CustomerFormArgs) {
  const form = useForm<Customer>({ resolver: zodResolver(customerSchema), defaultValues });
  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => saveCustomer(values))}
      className="flex flex-col gap-6"
    >
      <FormSections form={form} {...props} />
      {!props.readonly && (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outlined" color="neutral" onClick={() => form.reset()}>
            Descartar
          </Button>
          <Button type="submit" variant="flat" color="primary" disabled={props.disabled}>
            Cadastrar cliente
          </Button>
        </div>
      )}
    </form>
  );
}

// `form` entra só para a tabela de props descrevê-lo (sem controle).
const meta = preview.type<{ args: CustomerFormArgs & { form?: never } }>().meta({
  title: "Formulário/FormSections",
  // O `form` sai do `useForm` do app, criado no `render`: não é arg.
  component: FormSections<Customer> as ComponentType<Omit<FormSectionsProps<Customer>, "form">>,
  render: (args) => <CustomerForm {...args} />,
  decorators: [
    (Story) => (
      <div className="w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
  args: {
    sections: customerSections,
    headingLevel: 3,
    disabled: false,
    readonly: false,
  },
  argTypes: {
    form: {
      control: false,
      description:
        "O retorno do `useForm` do app, com o resolver dele. Os campos leem e escrevem nele; a validação e os valores iniciais são os do app.",
    },
    sections: {
      control: "object",
      description:
        'Seções e campos como no `FormBuilder`: título, `collapsible`, `defaultOpen`, `show`, seções aninhadas, `type: "repeat"` e `type: "content"`.',
    },
    fields: {
      control: false,
      description:
        "Atalho de uma seção sem título. Com `sections`, vale `sections` e o kit avisa em dev.",
    },
    headingLevel: {
      control: "inline-radio",
      options: [2, 3],
      description: "Nível do título das seções; as de dentro ficam um nível abaixo.",
      table: { defaultValue: { summary: "3" } },
    },
    disabled: {
      control: "boolean",
      description:
        "Todos os campos desabilitados. O `disabled` do `useForm` do app também desabilita.",
      table: { defaultValue: { summary: "false" } },
    },
    readonly: {
      control: "boolean",
      description: "Todos os campos só para ler: valor visível e focável, sem edição.",
      table: { defaultValue: { summary: "false" } },
    },
    className: { control: "text", description: "Classes da raiz (o bloco das seções)." },
    classNames: {
      control: false,
      description:
        "Classes por parte, as do `FormBuilder`: `section`, `repeatItem`, `repeatItemTitle` e `repeatAdd`. Somam aos padrões da chave `FormBuilder`.",
    },
    defaultValues: {
      control: "object",
      description: "Só da vitrine: os valores iniciais do `useForm` do app.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `As seções e a grade do \`FormBuilder\` dentro do formulário do app: o app tem o \`useForm\`, o \`<form>\`, o resolver e o botão; o kit desenha os campos, que escrevem no \`form\` dele.

**Quando usar**
- Formulário que o app já controla com o \`useForm\` dele (validação própria, envio próprio, estado compartilhado com outras partes da tela).
- Campos do kit num formulário que mistura blocos escritos à mão.

**Quando não usar**
- Cadastro e edição comuns: use o \`FormBuilder\`, que valida pelo schema, marca o obrigatório e cuida do envio e do erro do servidor.
- Dentro de um diálogo: use o \`FormDialog\`.

**O que fica com o app**
- Valores iniciais, modo de validação e o vazio de texto (\`""\` fica \`""\`).
- \`show\` só esconde: o schema do app decide se o campo escondido valida.
- O envio de arquivo funciona, mas não bloqueia o envio do app.

**Responsividade**
- A partir de 768px (\`md\`): grade de 12 colunas, e o \`colSpan\` de cada campo vale.
- Abaixo de 768px: uma coluna, cada campo na linha inteira.`,
      },
    },
  },
});

export const Playground = meta.story();

export const DentroDoFormDoApp = meta.story({
  name: "Dentro do form do app",
  args: { defaultValues: { ...emptyCustomer, name: "Papelaria Ponto Final Ltda." } },
  parameters: {
    docs: {
      description: {
        story:
          "Enviar pelo botão do app com erro abre a seção recolhida, faz os campos com erro tremerem e leva o foco ao primeiro.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const address = canvas.getByRole("button", { name: "Endereço de entrega" });
    await userEvent.type(canvas.getByRole("textbox", { name: "CNPJ" }), "12345678000190");
    await userEvent.type(
      canvas.getByRole("textbox", { name: "E-mail de compras" }),
      "compras@pontofinal.com.br",
    );

    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar cliente" }));

    await waitFor(() => expect(address).toHaveAttribute("aria-expanded", "true"));
    await waitFor(() => expect(canvas.getByRole("textbox", { name: "Cidade" })).toHaveFocus());
    await expect(saveCustomer).not.toHaveBeenCalled();
  },
});

export const Edicao = meta.story({
  name: "Edição com contatos",
  args: { defaultValues: savedCustomer },
});

export const Desabilitado = meta.story({
  args: { defaultValues: savedCustomer, disabled: true },
  decorators: [
    (Story) => (
      <div className="flex flex-col gap-4">
        <Alert tone="warning" title="Cadastro bloqueado">
          O cliente tem uma fatura vencida há 45 dias; a edição volta quando ela for paga.
        </Alert>
        <Story />
      </div>
    ),
  ],
});

export const SomenteLeitura = meta.story({
  name: "Somente leitura",
  args: { defaultValues: savedCustomer, readonly: true },
});

export const Customizado = meta.story({
  args: {
    defaultValues: savedCustomer,
    className: "rounded-lg border border-border bg-card p-4 md:p-6",
    classNames: {
      section: "gap-5",
      repeatItem: "bg-muted/40",
      repeatItemTitle: "text-primary",
      repeatAdd: "w-full justify-center sm:w-auto",
    },
  },
});

export const Celular = meta.story({
  args: { defaultValues: savedCustomer },
  globals: { viewport: { value: "celular", isRotated: false } },
});
