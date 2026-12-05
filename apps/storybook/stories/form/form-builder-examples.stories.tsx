import { expect, fn, userEvent, within } from "storybook/test";
import { z } from "zod";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import {
  FormBuilder,
  type FormBuilderProps,
} from "@geminexus/reactify/components/form/form-builder";
import { FormSubmitError } from "@geminexus/reactify/components/form/form-submit-error";
import { KitDefaults } from "@geminexus/reactify/lib/kit-defaults";
import { useFormat } from "@geminexus/reactify/helpers";
import preview from "../../.storybook/preview";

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
            renderItemTitle: ({ index }) => `Item ${index + 1}`,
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

const invoiceSchema = z.object({
  number: z.string().min(1, "Informe o número da fatura."),
  customer: z.string().min(1, "Escolha o cliente."),
  amount: z.number().min(0.01, "Informe o valor."),
  installments: z.enum(["1", "3", "6"]),
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
  sendByEmail: z.boolean().optional(),
});

// Padrões da subárvore: todo campo do formulário ganha rótulo com peso e
// erro com fio à esquerda. Constante de módulo: objeto estável.
const invoiceFieldDefaults = {
  Field: {
    classNames: {
      label: "font-medium",
      error: "border-l-2 border-destructive pl-2",
    },
  },
} as const;

export const Customizado = meta.story({
  decorators: [
    (Story) => (
      <KitDefaults value={invoiceFieldDefaults}>
        <Story />
      </KitDefaults>
    ),
  ],
  args: schemaArgs({
    schema: invoiceSchema,
    defaultValues: {
      number: "2026-0481",
      customer: "c-8",
      amount: 4870.5,
      installments: "3",
      notes:
        "Faturar junto com a reposição de dezembro: 40 cadernos pautados A5, 12 luminárias de mesa e 6 cafeteiras italianas, com entrega no depósito da Rua das Palmeiras.",
      sendByEmail: true,
    },
    onSubmit: fn(async () => {
      await wait(400);
      throw new FormSubmitError({
        formError: "A fatura não foi emitida: o cliente está com o cadastro em revisão.",
      });
    }),
    submitLabel: "Emitir fatura",
    className: "rounded-lg border border-border bg-card p-4 md:p-6",
    classNames: {
      section: "gap-5",
      error: "shadow-xs",
      actions: "border-t border-border pt-4",
      submit: "w-full sm:w-auto sm:min-w-40",
    },
    sections: [
      {
        title: "Fatura",
        description: "Os dados que vão impressos no documento enviado ao cliente.",
        fields: [
          {
            type: "text",
            name: "number",
            label: "Número",
            prefix: "NF-",
            colSpan: 4,
            classNames: { prefix: "font-medium text-foreground", control: "tabular-nums" },
          },
          {
            type: "select",
            name: "customer",
            label: "Cliente",
            colSpan: 8,
            options: [
              { value: "c-7", label: "Mercado Bom Preço" },
              { value: "c-8", label: "Papelaria Central" },
              { value: "c-9", label: "Casa & Jardim Ltda." },
            ],
            classNames: { option: "font-medium" },
          },
          {
            type: "currency",
            name: "amount",
            label: "Valor total",
            colSpan: 6,
            classNames: { control: "font-medium" },
          },
          {
            type: "radio",
            name: "installments",
            label: "Parcelas",
            colSpan: 6,
            options: [
              { value: "1", label: "À vista" },
              { value: "3", label: "3 vezes", description: "Sem juros." },
              { value: "6", label: "6 vezes", description: "Com 1,5% ao mês." },
            ],
            classNames: { option: "rounded-sm px-2 hover:bg-muted" },
          },
          {
            type: "textarea",
            name: "notes",
            label: "Observações",
            hint: "Aparecem no rodapé da fatura.",
            rows: 3,
            counter: 200,
            classNames: { hint: "italic", counter: "font-medium" },
          },
          {
            type: "switch",
            name: "sendByEmail",
            label: "Enviar a fatura por e-mail ao cliente",
            className: "md:col-span-8",
          },
        ],
      },
    ],
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Emitir fatura" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("cadastro em revisão");
  },
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte em três níveis. No `FormBuilder`, o `className` vai no `<form>` (aqui, um quadro) e as `classNames` (`section`, `error`, `actions` e `submit`, listadas em `formBuilderParts`) nas partes. Em cada campo, a config leva `className` (a célula da grade) e `classNames`: as da moldura (`fieldParts`: `label`, `hint`, `box`, `control`, `prefix`, `suffix`, `counter`, `error`) e as próprias do tipo (`option` do select e do radio). Um `KitDefaults` com a chave `Field` põe peso em todo rótulo e um fio em todo erro. A story envia e o servidor recusa: o erro geral aparece no topo. Abaixo de 640px (`sm`) o botão ocupa a linha; a largura das células (`colSpan`) vale a partir de 768px (`md`), e o `className` da célula a troca com o mesmo prefixo.",
      },
    },
  },
});

const customerOptions = [
  { value: "c-7", label: "Mercado Bom Preço" },
  { value: "c-8", label: "Papelaria Central" },
  { value: "c-9", label: "Casa & Jardim Ltda." },
];

const quickOrderSchema = z.object({
  customer: z.string().min(1, "Escolha o cliente."),
  product: z.string().min(1, "Escolha o produto."),
  quantity: z.number().int().min(1, "Peça ao menos 1 unidade."),
  unitPrice: z.number().min(0.01, "Informe o preço."),
  shipping: z.enum(["pickup", "delivery"]),
  zipCode: z.string().length(8, "O CEP tem 8 dígitos.").optional(),
  street: z.string().min(1, "Informe a rua.").optional(),
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
});

/** O total do pedido, pela moeda do provider; acompanha a digitação. */
function OrderTotal({ quantity, unitPrice }: { quantity?: number; unitPrice?: number }) {
  const { formatNumber } = useFormat();
  return (
    <div className="flex h-full flex-col justify-end rounded-md bg-muted px-4 py-3">
      <span className="text-meta text-muted-foreground">Total do pedido</span>
      <output className="text-title text-foreground tabular-nums">
        {formatNumber("currency", (quantity ?? 0) * (unitPrice ?? 0))}
      </output>
    </div>
  );
}

export const PedidoComTotal = meta.story({
  name: "Pedido com total, entrega condicional e ações",
  args: schemaArgs({
    schema: quickOrderSchema,
    defaultValues: { customer: "c-8", product: "p-104", quantity: 3, unitPrice: 29.9 },
    onSubmit: fn(async () => {
      await wait(600);
    }),
    submitLabel: "Registrar pedido",
    actions: (
      <Button variant="outlined" color="neutral" onClick={fn()}>
        Cancelar
      </Button>
    ),
    sections: [
      {
        title: "Pedido",
        fields: [
          { type: "select", name: "customer", label: "Cliente", options: customerOptions },
          {
            type: "select",
            name: "product",
            label: "Produto",
            options: productOptions,
            colSpan: { base: 12, lg: 6 },
          },
          {
            type: "number",
            name: "quantity",
            label: "Quantidade",
            min: 1,
            colSpan: { base: 6, lg: 2 },
          },
          {
            type: "currency",
            name: "unitPrice",
            label: "Preço unitário",
            colSpan: { base: 6, lg: 4 },
          },
          {
            type: "content",
            id: "total",
            render: (values) => (
              <OrderTotal quantity={values.quantity} unitPrice={values.unitPrice} />
            ),
          },
          {
            type: "radio",
            name: "shipping",
            label: "Como o cliente recebe",
            options: [
              { value: "pickup", label: "Retira na loja", description: "Sem custo." },
              { value: "delivery", label: "Entrega no endereço", description: "Até 3 dias úteis." },
            ],
          },
        ],
      },
      {
        title: "Endereço de entrega",
        description: "Só aparece quando o pedido vai ser entregue.",
        show: (values) => values.shipping === "delivery",
        fields: [
          { type: "text", name: "zipCode", label: "CEP", mask: "cep", colSpan: 4 },
          { type: "text", name: "street", label: "Rua e número", colSpan: 8 },
        ],
      },
      {
        title: "Observações",
        defaultOpen: false,
        fields: [{ type: "textarea", name: "notes", label: "Observação", rows: 3, counter: 200 }],
      },
    ],
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/R\$\s89,70/)).toBeInTheDocument();
    await expect(canvas.queryByRole("heading", { name: "Endereço de entrega" })).toBeNull();
    await userEvent.click(canvas.getByRole("radio", { name: /Entrega no endereço/ }));
    await expect(
      await canvas.findByRole("heading", { name: "Endereço de entrega" }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Observações" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          'O total (`type: "content"`) acompanha quantidade e preço pelo `useFormat`, sem entrar nos valores. A seção de entrega tem `show`: some na retirada e sai da validação. Observações começa recolhida (`defaultOpen: false`), e Cancelar fica em `actions`, ao lado do enviar. Abaixo de 1024px (`lg`), produto ocupa a linha e quantidade e preço dividem a seguinte (`colSpan` por breakpoint).',
      },
    },
  },
});

const orderItemsSchema = z.object({
  items: z
    .array(
      z.object({
        product: z.string().min(1, "Escolha o produto."),
        quantity: z.number().int().min(1, "Use ao menos 1."),
        note: z.string().max(80, "Use até 80 caracteres.").optional(),
      }),
    )
    .min(1, "Inclua ao menos um item."),
});

export const ItensDoPedido = meta.story({
  name: "Itens do pedido",
  args: schemaArgs({
    schema: orderItemsSchema,
    defaultValues: {
      items: [
        { product: "p-101", quantity: 2 },
        { product: "p-104", quantity: 5, note: "Embalar separado" },
      ],
    },
    onSubmit: fn(async () => {
      await wait(400);
    }),
    submitLabel: "Registrar pedido",
    sections: [
      {
        title: "Itens",
        description: "Suba e desça para ordenar a separação no estoque.",
        fields: [
          {
            type: "repeat",
            name: "items",
            min: 1,
            max: 5,
            sortable: true,
            addLabel: "Adicionar item",
            newItem: { quantity: 1 },
            renderItemTitle: ({ index, item }) =>
              `Item ${index + 1}${item.quantity ? ` · ${item.quantity} un.` : ""}`,
            renderItemActions: ({ duplicate }) => (
              <Button variant="text" color="neutral" size="sm" onClick={duplicate}>
                Duplicar
              </Button>
            ),
            fields: [
              {
                type: "select",
                name: "product",
                label: "Produto",
                options: productOptions,
                colSpan: 7,
              },
              { type: "number", name: "quantity", label: "Quantidade", min: 1, colSpan: 5 },
              { type: "text", name: "note", label: "Observação do item" },
            ],
          },
        ],
      },
    ],
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Adicionar item" }));
    const quantities = canvas.getAllByRole("textbox", { name: "Quantidade" });
    await expect(quantities).toHaveLength(3);
    await expect(quantities[2]).toHaveValue("1");
    await userEvent.click(canvas.getByRole("button", { name: /Mover Item 3 .* para cima/ }));
    await expect(canvas.queryByRole("button", { name: /Mover Item 1 .* para cima/ })).toBeNull();
  },
  parameters: {
    docs: {
      description: {
        story:
          "O item novo nasce com `newItem` (quantidade 1). `sortable` põe subir e descer em cada item, e o foco acompanha o item que mudou de lugar. Duplicar vem de `renderItemActions`, que recebe também o item para montar o título. O remover usa o título do item no nome acessível.",
      },
    },
  },
});
