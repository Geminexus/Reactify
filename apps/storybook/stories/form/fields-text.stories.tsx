import { expect, fn, userEvent, within } from "storybook/test";
import { z } from "zod";

import { fieldsSchema, oneField } from "./field-stories.fixtures";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Formulário/Campos/Texto e número",
  component: FormBuilder<typeof fieldsSchema>,
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: {
    schema: fieldsSchema,
    sections: oneField("textarea").sections,
    onSubmit: fn(async () => {}),
    submitLabel: "Validar",
  },
  parameters: {
    docs: {
      description: {
        component: "Os campos de texto e número: `text`, `textarea`, `number`, `currency` e `otp`.",
      },
    },
  },
});

export const Playground = meta.story();

export const Numero = meta.story({
  name: "Número",
  args: { ...oneField("number"), defaultValues: { number: 12 } },
});

const notesSchema = z.object({ notes: z.string().optional() });

export const AreaComLinhas = meta.story({
  name: "Área com linhas mínima e máxima",
  render: () => (
    <FormBuilder
      schema={notesSchema}
      sections={[
        {
          fields: [
            {
              type: "textarea",
              name: "notes",
              label: "Instruções de entrega",
              hint: "Começa com 8 linhas e cresce até 12; depois disso, rola.",
              rows: 8,
              maxRows: 12,
            },
          ],
        },
      ]}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  // A altura medida só existe no navegador: o unitário (jsdom) não a vê.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvas.getByRole("textbox", { name: "Instruções de entrega" });
    const style = getComputedStyle(area);
    const line = parseFloat(style.lineHeight);
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);

    await expect(area.getBoundingClientRect().height).toBeGreaterThanOrEqual(8 * line);

    await userEvent.click(area);
    await userEvent.paste("Deixar com o porteiro.\n".repeat(30));
    await expect(area.getBoundingClientRect().height).toBeLessThanOrEqual(12 * line + padding + 1);
    await expect(area.scrollHeight).toBeGreaterThan(area.clientHeight);
  },
  parameters: {
    docs: {
      description: {
        story: "`rows` é a altura mínima e `maxRows` a máxima; depois dela, o texto rola.",
      },
    },
  },
});

const narrowSchema = z.object({
  quantity: z.number().optional(),
  stock: z.number().optional(),
});

export const NumeroEstreito = meta.story({
  name: "Número em coluna estreita",
  render: () => (
    <div className="w-[180px]">
      <FormBuilder
        schema={narrowSchema}
        sections={[
          {
            fields: [
              { type: "number", name: "quantity", label: "Quantidade" },
              { type: "number", name: "stock", label: "Estoque", suffix: "un" },
            ],
          },
        ]}
        defaultValues={{ quantity: 1, stock: 40 }}
        onSubmit={fn(async () => {})}
        submitLabel="Salvar"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const label of ["Quantidade", "Estoque"]) {
      const boxEl = canvas
        .getByRole("textbox", { name: label })
        .closest("[data-slot=field-box]") as HTMLElement;
      const increase = within(boxEl).getByRole("button", { name: "Aumentar" });
      const box = boxEl.getBoundingClientRect();
      const button = increase.getBoundingClientRect();
      await expect(button.width).toBeGreaterThan(0);
      await expect(button.right).toBeLessThanOrEqual(box.right + 0.5);
    }
  },
  parameters: {
    docs: {
      description: {
        story: "Numa coluna de 180px, os passos − e + continuam dentro da moldura.",
      },
    },
  },
});

const currencySchema = z.object({ budget: z.number().optional() });

export const Moeda = meta.story({
  render: () => (
    <FormBuilder
      schema={currencySchema}
      sections={[
        {
          fields: [
            {
              type: "currency",
              name: "budget",
              label: "Limite de crédito mensal",
              clearable: true,
            },
          ],
        },
      ]}
      defaultValues={{ budget: 1234.5 }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
});

export const Codigo = meta.story({
  name: "Código (OTP)",
  args: oneField("otp"),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByLabelText("Dígito 1 de 6"));
    await userEvent.paste("482913");
    await expect(canvas.getByLabelText("Dígito 6 de 6")).toHaveValue("3");
  },
});

export const CodigoVerificando = meta.story({
  name: "Código verificando, oculto",
  render: () => (
    <FormBuilder
      schema={z.object({ code: z.string().length(6) })}
      sections={[
        {
          fields: [
            {
              type: "otp",
              name: "code",
              label: "Código de entrega",
              hint: "Enviado ao cliente por SMS.",
              length: 6,
              masked: true,
              loading: true,
            },
          ],
        },
      ]}
      defaultValues={{ code: "482913" }}
      onSubmit={fn(async () => {})}
      submitLabel="Confirmar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "`masked` e `loading`: casas ocultas, com o traço na borda enquanto o app confere.",
      },
    },
  },
});

const counterSchema = z.object({ title: z.string().max(40).optional() });

export const ContadorEstourado = meta.story({
  name: "Contador estourado",
  render: () => (
    <FormBuilder
      schema={counterSchema}
      sections={[
        {
          fields: [{ type: "text", name: "title", label: "Título da campanha", counter: 20 }],
        },
      ]}
      defaultValues={{ title: "Liquidação de verão com frete grátis" }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const counter = canvas.getByText("36/20");
    await expect(counter).toHaveAttribute("data-over");
  },
  parameters: {
    docs: {
      description: {
        story: "Acima do limite de `counter`, o contador fica na cor de erro.",
      },
    },
  },
});

const stockSchema = z.object({
  sku: z.string().min(1),
  quantity: z.number().int().min(1),
  pickupCode: z.string().length(4),
  note: z.string().max(120).optional(),
});

export const Etiquetas = meta.story({
  args: {
    sections: [
      {
        fields: [
          {
            type: "tags",
            name: "tags",
            label: "Etiquetas do pedido",
            hint: "Enter ou vírgula criam a etiqueta.",
            suggestions: ["Frágil", "Urgente", "Presente"],
            max: 5,
            clearable: true,
            classNames: { chip: "font-medium", popup: "shadow-lg" },
          },
        ],
      },
    ],
    defaultValues: { tags: ["Frágil"] },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Etiquetas do pedido" });
    await userEvent.type(input, "Retirada na loja,");
    await expect(canvas.getByText("Retirada na loja")).toBeVisible();
    await expect(input).toHaveValue("");

    // Repetida, sem caixa nem acento: fica no campo, com o motivo.
    await userEvent.type(input, "fragil{Enter}");
    await expect(canvas.getByText("“fragil” já está na lista.")).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story:
          "O campo `tags`: lista de textos livres com sugestões, limite e `classNames` nas partes `chip` e `popup`.",
      },
    },
  },
});

export const Customizado = meta.story({
  render: () => (
    <FormBuilder
      schema={stockSchema}
      sections={[
        {
          fields: [
            {
              type: "text",
              name: "sku",
              label: "Código do produto no estoque",
              prefix: "SKU",
              suffix: "/ caixa",
              classNames: {
                label: "font-medium",
                box: "bg-muted/40",
                control: "font-mono",
                prefix: "font-medium text-foreground",
                suffix: "pr-3",
              },
            },
            {
              type: "number",
              name: "quantity",
              label: "Caixas a separar",
              suffix: "cx",
              classNames: { control: "font-medium", suffix: "pr-3" },
            },
            {
              type: "otp",
              name: "pickupCode",
              label: "Código de retirada",
              length: 4,
              classNames: { cell: "rounded-lg", control: "font-medium" },
            },
            {
              type: "textarea",
              name: "note",
              label: "Observação para a separação",
              hint: "A equipe do depósito lê esta nota antes de montar o pedido.",
              counter: 120,
              rows: 3,
              classNames: { hint: "italic", counter: "font-medium" },
            },
          ],
        },
      ]}
      defaultValues={{
        sku: "CAF-ITA-006",
        quantity: 12,
        pickupCode: "4821",
        note: "Separar as cafeteiras italianas da prateleira de cima; as de baixo estão reservadas para a loja física.",
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "`classNames` nas partes da moldura e na `cell` do `otp`.",
      },
    },
  },
});
