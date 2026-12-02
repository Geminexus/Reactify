import { expect, fn, userEvent, within } from "storybook/test";
import { z } from "zod";

import { FormBuilder, type FormBuilderProps } from "./form-builder";
import { FormSubmitError } from "./form-submit-error";
import preview from "../../../.storybook/preview";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/*
 * Formulários inteiros, de ponta a ponta: o que uma tela de cadastro monta
 * com o FormBuilder. As props estão documentadas em "FormBuilder".
 */
const customerSchema = z.object({
  kind: z.enum(["person", "company"]),
  name: z.string().min(1, "Informe o nome."),
  cpf: z.string().length(11, "O CPF tem 11 dígitos."),
  cnpj: z.string().length(14, "O CNPJ tem 14 dígitos."),
  email: z.email("Use um e-mail válido."),
  phone: z.string().min(10, "Informe o telefone com DDD."),
  zipCode: z.string().length(8, "O CEP tem 8 dígitos."),
  street: z.string().min(1, "Informe a rua."),
  number: z.string().min(1, "Informe o número."),
  city: z.string().min(1, "Informe a cidade."),
  creditLimit: z.number().min(0).optional(),
  paymentTerm: z.string().min(1, "Escolha o prazo."),
  newsletter: z.boolean().optional(),
  notes: z.string().max(280, "Use até 280 caracteres.").optional(),
});

const meta = preview.meta({
  title: "Formulário/FormBuilder/Exemplos",
  component: FormBuilder<typeof customerSchema>,
  decorators: [
    (Story) => (
      <div className="w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      subtitle:
        "Formulários completos montados com o `FormBuilder`: seções, campos variados, validação do schema e erro do servidor.",
      description: {
        component: `**Responsividade**
- A partir de 768px (\`md\`), a grade de 12 colunas e o \`colSpan\` valem.
- Abaixo de 768px, cada campo ocupa a linha inteira e os controles têm 44px de altura.`,
      },
    },
  },
});

export const CadastroDeCliente = meta.story({
  name: "Cadastro de cliente",
  args: {
    schema: customerSchema,
    defaultValues: {
      kind: "company",
      name: "Mercado Bom Preço Ltda.",
      cnpj: "12345678000190",
      email: "compras@bompreco",
      phone: "32001234",
      zipCode: "74230010",
      street: "Rua das Palmeiras",
      number: "120",
      city: "Goiânia",
      creditLimit: 25000,
      paymentTerm: "30-60",
      newsletter: true,
    },
    onSubmit: fn(async () => {
      await wait(600);
    }),
    submitLabel: "Cadastrar cliente",
    sections: [
      {
        title: "Identificação",
        fields: [
          {
            type: "radio",
            name: "kind",
            label: "Tipo de cliente",
            options: [
              { value: "person", label: "Pessoa física" },
              { value: "company", label: "Pessoa jurídica" },
            ],
          },
          { type: "text", name: "name", label: "Nome ou razão social", colSpan: 8 },
          {
            type: "text",
            name: "cpf",
            label: "CPF",
            mask: "cpf",
            colSpan: 4,
            show: (values) => values.kind === "person",
          },
          {
            type: "text",
            name: "cnpj",
            label: "CNPJ",
            mask: "cnpj",
            colSpan: 4,
            show: (values) => values.kind === "company",
          },
        ],
      },
      {
        title: "Contato",
        fields: [
          { type: "text", name: "email", label: "E-mail", colSpan: 7 },
          { type: "text", name: "phone", label: "Telefone", mask: "phone", colSpan: 5 },
        ],
      },
      {
        title: "Endereço de entrega",
        collapsible: true,
        fields: [
          { type: "text", name: "zipCode", label: "CEP", mask: "cep", colSpan: 3 },
          { type: "text", name: "street", label: "Rua", colSpan: 7 },
          { type: "text", name: "number", label: "Número", colSpan: 2 },
          { type: "text", name: "city", label: "Cidade", colSpan: 6 },
        ],
      },
      {
        title: "Condições comerciais",
        description: "Valem para os próximos pedidos; os abertos seguem como estão.",
        fields: [
          { type: "currency", name: "creditLimit", label: "Limite de crédito", colSpan: 6 },
          {
            type: "select",
            name: "paymentTerm",
            label: "Prazo de pagamento",
            colSpan: 6,
            options: [
              { value: "cash", label: "À vista" },
              { value: "30", label: "30 dias" },
              { value: "30-60", label: "30 e 60 dias" },
              { value: "30-60-90", label: "30, 60 e 90 dias" },
            ],
          },
          { type: "switch", name: "newsletter", label: "Recebe ofertas por e-mail" },
          { type: "textarea", name: "notes", label: "Observações", rows: 3, counter: 280 },
        ],
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar cliente" }));
    await expect(await canvas.findByRole("textbox", { name: "E-mail" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Um cadastro completo: escolha à vista, máscaras (CPF, CNPJ, telefone e CEP), moeda, prazo, interruptor e observação com contador. O tipo de cliente troca o CPF pelo CNPJ com `show`; o escondido sai da validação. A story abre preenchida e envia: só o e-mail sem domínio completo e o telefone sem DDD voltam com erro.",
      },
    },
  },
});

export const CadastroVazio = meta.story({
  name: "Cadastro enviado vazio",
  args: {
    ...CadastroDeCliente.input.args,
    defaultValues: { kind: "company", newsletter: true },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar cliente" }));
    await expect(
      await canvas.findByRole("textbox", { name: "Nome ou razão social" }),
    ).toHaveAttribute("aria-invalid", "true");
  },
  parameters: {
    docs: {
      description: {
        story:
          "O mesmo cadastro enviado sem nada preenchido: cada campo obrigatório mostra a mensagem do schema e o foco vai para o primeiro inválido.",
      },
    },
  },
});

const orderSchema = z.object({
  customer: z.string().min(1, "Escolha o cliente."),
  items: z
    .array(
      z.object({
        product: z.string().min(1, "Escolha o produto."),
        quantity: z.number().int().min(1, "Use ao menos 1."),
        unitPrice: z.number().min(0.01, "Informe o preço."),
      }),
    )
    .min(1),
  deliverOn: z.date({ error: "Escolha a data da entrega." }),
  shipping: z.enum(["pickup", "standard", "express"]),
  giftWrap: z.boolean().optional(),
});

const productOptions = [
  { value: "p-101", label: "Cafeteira italiana 6 xícaras" },
  { value: "p-102", label: "Luminária de mesa articulada" },
  { value: "p-103", label: "Vaso de cerâmica 30 cm" },
  { value: "p-104", label: "Caderno pautado A5" },
];

/**
 * O FormBuilder é genérico no schema, e a meta fixa o do cliente. A story com
 * outro schema confere os args contra o schema dela aqui e só então entra na
 * meta: no runtime os args são os mesmos.
 */
function schemaArgs<S extends z.ZodObject>(args: FormBuilderProps<S>) {
  return args as unknown as FormBuilderProps<typeof customerSchema>;
}

export const PedidoComItens = meta.story({
  name: "Pedido com itens e erro do servidor",
  args: schemaArgs({
    schema: orderSchema,
    defaultValues: {
      customer: "c-7",
      items: [{ product: "p-101", quantity: 2, unitPrice: 189.9 }],
      shipping: "standard",
      deliverOn: new Date(2026, 11, 18),
    },
    onSubmit: fn(async () => {
      await wait(600);
      throw new FormSubmitError({
        fieldErrors: { "items.0.quantity": "Só resta 1 unidade no depósito." },
        formError: "O pedido não foi salvo. Ajuste o item e envie de novo.",
      });
    }),
    submitLabel: "Registrar pedido",
    sections: [
      {
        title: "Cliente",
        fields: [
          {
            type: "select",
            name: "customer",
            label: "Cliente",
            options: [
              { value: "c-7", label: "Mercado Bom Preço" },
              { value: "c-8", label: "Papelaria Central" },
              { value: "c-9", label: "Casa & Jardim Ltda." },
            ],
          },
        ],
      },
      {
        title: "Itens",
        fields: [
          {
            type: "repeat",
            name: "items",
            min: 1,
            max: 6,
            addLabel: "Adicionar item",
            renderItemTitle: (index) => `Item ${index + 1}`,
            fields: [
              {
                type: "select",
                name: "product",
                label: "Produto",
                options: productOptions,
                colSpan: 5,
              },
              { type: "number", name: "quantity", label: "Quantidade", min: 1, colSpan: 3 },
              { type: "currency", name: "unitPrice", label: "Preço unitário", colSpan: 4 },
            ],
          },
        ],
      },
      {
        title: "Entrega",
        fields: [
          { type: "date", name: "deliverOn", label: "Entregar em", colSpan: 6 },
          {
            type: "radio",
            name: "shipping",
            label: "Modalidade",
            options: [
              { value: "pickup", label: "Retirada na loja", description: "Sem custo." },
              { value: "standard", label: "Padrão", description: "Até 5 dias úteis." },
              { value: "express", label: "Expressa", description: "Até 2 dias úteis." },
            ],
          },
          { type: "checkbox", name: "giftWrap", label: "Embrulhar para presente" },
        ],
      },
    ],
  }),
  parameters: {
    docs: {
      description: {
        story:
          "Itens repetíveis com produto, quantidade e preço; data e modalidade de entrega. Ao enviar, o servidor recusa: o erro de `items.0.quantity` aparece no campo do primeiro item, e `formError` vai para o topo.",
      },
    },
  },
});
