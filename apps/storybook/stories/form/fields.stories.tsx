import { expect, fn, userEvent, within } from "storybook/test";
import { AtSignIcon, CircleCheckIcon, SearchIcon } from "lucide-react";
import { z } from "zod";

import { fieldsSchema, oneField, sampleFields } from "./field-stories.fixtures";
import type { FormSection } from "@geminexus/reactify/components/form/form-sections";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import { categoryOptions, searchPeople } from "./product-form.fixtures";
import preview from "../../.storybook/preview";

/*
 * Os 14 tipos de campo juntos: a moldura, os estados e o celular. O guia de
 * cada família mora no site.
 */
const meta = preview.meta({
  title: "Formulário/Campos",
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
    sections: oneField("text").sections,
    onSubmit: fn(async () => {}),
    submitLabel: "Validar",
  },
  argTypes: {
    schema: { control: false, description: "Schema Zod do formulário." },
    sections: { control: "object", description: "Uma seção com o campo do exemplo." },
    defaultValues: { control: "object", description: "Valor inicial do campo." },
    onSubmit: { description: "Recebe os valores validados." },
    submitLabel: { control: "text", description: "Rótulo do botão de enviar." },
    id: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component: "Os 14 tipos de campo do `FormBuilder`, escolhidos pelo `type` da config.",
      },
    },
  },
});

export const Playground = meta.story();

export const TodosComErro = meta.story({
  name: "Todos com erro",
  args: { sections: [{ fields: Object.values(sampleFields) }] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Validar" }));
    await expect(await canvas.findByRole("textbox", { name: "Nome do cliente" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
  parameters: {
    docs: {
      description: { story: "Cada tipo com o erro do schema: ícone e texto, nunca só a cor." },
    },
  },
});

export const Celular = meta.story({
  args: { sections: [{ fields: Object.values(sampleFields) }] },
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "Abaixo de 768px: moldura de 44px, texto de 16px e opções com 44px de toque.",
      },
    },
  },
});

// Estados lado a lado: cada campo é opcional, menos o da seção de erro.
const statesSchema = z.object({
  normal: z.string().optional(),
  readonly: z.string().optional(),
  disabled: z.string().optional(),
  loading: z.string().optional(),
  invalid: z.email("Use um e-mail válido."),
  filledReadonly: z.number().optional(),
  filledLoading: z.date().optional(),
});
type StatesValues = z.infer<typeof statesSchema>;

const statesSections: FormSection<StatesValues>[] = [
  {
    title: "Normal, só leitura, desabilitado e carregando",
    fields: [
      { type: "text", name: "normal", label: "Razão social", colSpan: 12 },
      { type: "text", name: "readonly", label: "Código do cliente", readonly: true },
      {
        type: "text",
        name: "disabled",
        label: "Limite aprovado",
        disabled: true,
        hint: "Só o financeiro altera o limite.",
      },
      {
        type: "text",
        name: "loading",
        label: "CEP",
        mask: "cep",
        hint: "Buscando o endereço…",
        loading: true,
      },
    ],
  },
  {
    title: "Com erro",
    fields: [{ type: "text", name: "invalid", label: "E-mail de cobrança" }],
  },
  {
    title: "Em filled",
    fields: [
      {
        type: "number",
        name: "filledReadonly",
        label: "Pedidos no mês",
        variant: "filled",
        readonly: true,
      },
      {
        type: "date",
        name: "filledLoading",
        label: "Última compra",
        variant: "filled",
        loading: true,
      },
    ],
  },
];

export const Estados = meta.story({
  render: () => (
    <FormBuilder
      schema={statesSchema}
      sections={statesSections}
      defaultValues={{
        normal: "Papelaria Central Ltda.",
        readonly: "CLI-00731",
        disabled: "R$ 15.000,00",
        loading: "01310100",
        invalid: "financeiro@",
        filledReadonly: 18,
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Validar" }));
    await expect(
      await canvas.findByRole("textbox", { name: "E-mail de cobrança" }),
    ).toHaveAttribute("aria-invalid", "true");
  },
  parameters: {
    docs: {
      description: {
        story:
          "Normal, só leitura, desabilitado com o motivo na ajuda, carregando e com erro depois de enviar.",
      },
    },
  },
});

// Moldura: cada campo é opcional, para a story mostrar a aparência sem erro.
const frameSchema = z.object({
  outlinedDefault: z.string().optional(),
  outlinedComfortable: z.string().optional(),
  outlinedCompact: z.string().optional(),
  filledDefault: z.string().optional(),
  filledComfortable: z.string().optional(),
  filledCompact: z.string().optional(),
  roundedMd: z.string().optional(),
  roundedLg: z.string().optional(),
  roundedFull: z.string().optional(),
  filledSelect: z.string().optional(),
  filledNumber: z.number().optional(),
  filledDate: z.date().optional(),
  filledTextarea: z.string().optional(),
});
type FrameValues = z.infer<typeof frameSchema>;

const frameSections: FormSection<FrameValues>[] = [
  {
    title: "outlined (padrão)",
    fields: [
      {
        type: "text",
        name: "outlinedDefault",
        label: "Densidade padrão",
        placeholder: "Buscar pedido",
        prependIcon: <SearchIcon />,
      },
      {
        type: "text",
        name: "outlinedComfortable",
        label: "Confortável",
        placeholder: "Buscar pedido",
        density: "comfortable",
        prependIcon: <SearchIcon />,
      },
      {
        type: "text",
        name: "outlinedCompact",
        label: "Compacta",
        placeholder: "Buscar pedido",
        density: "compact",
        prependIcon: <SearchIcon />,
      },
    ],
  },
  {
    title: "filled",
    fields: [
      {
        type: "text",
        name: "filledDefault",
        label: "Densidade padrão",
        placeholder: "nome@empresa.com",
        variant: "filled",
        prependIcon: <AtSignIcon />,
        appendIcon: <CircleCheckIcon />,
      },
      {
        type: "text",
        name: "filledComfortable",
        label: "Confortável",
        placeholder: "nome@empresa.com",
        variant: "filled",
        density: "comfortable",
        prependIcon: <AtSignIcon />,
      },
      {
        type: "text",
        name: "filledCompact",
        label: "Compacta",
        placeholder: "nome@empresa.com",
        variant: "filled",
        density: "compact",
        prependIcon: <AtSignIcon />,
      },
    ],
  },
  {
    title: "Raio",
    fields: [
      { type: "text", name: "roundedMd", label: "rounded md", rounded: "md" },
      { type: "text", name: "roundedLg", label: "rounded lg", variant: "filled", rounded: "lg" },
      {
        type: "text",
        name: "roundedFull",
        label: "rounded full",
        rounded: "full",
        prependIcon: <SearchIcon />,
      },
    ],
  },
  {
    title: "Outros campos em filled",
    fields: [
      {
        type: "select",
        name: "filledSelect",
        label: "Categoria",
        options: categoryOptions,
        variant: "filled",
      },
      { type: "number", name: "filledNumber", label: "Quantidade por caixa", variant: "filled" },
      { type: "date", name: "filledDate", label: "Repor em", variant: "filled" },
      { type: "textarea", name: "filledTextarea", label: "Observações", variant: "filled" },
    ],
  },
];

export const Variantes = meta.story({
  render: () => (
    <FormBuilder
      schema={frameSchema}
      sections={frameSections}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "A moldura: `variant`, `density`, `rounded` e os ícones dentro dela.",
      },
    },
  },
});

// Carregando: o campo segue editável; só a borda e o `aria-busy` mudam.
const loadingSchema = z.object({
  text: z.string().optional(),
  number: z.number().optional(),
  autocomplete: z.string().optional(),
  date: z.date().optional(),
  filledText: z.string().optional(),
  filledNumber: z.number().optional(),
  filledAutocomplete: z.string().optional(),
  filledDate: z.date().optional(),
  roundedFull: z.string().optional(),
});
type LoadingValues = z.infer<typeof loadingSchema>;

const loadingSections: FormSection<LoadingValues>[] = [
  {
    title: "outlined",
    fields: [
      { type: "text", name: "text", label: "Nome do cliente", loading: true },
      { type: "number", name: "number", label: "Quantidade por caixa", loading: true },
      {
        type: "autocomplete",
        name: "autocomplete",
        label: "Responsável",
        loadOptions: searchPeople,
        loading: true,
      },
      { type: "date", name: "date", label: "Repor em", loading: true },
    ],
  },
  {
    title: "filled",
    fields: [
      {
        type: "text",
        name: "filledText",
        label: "Nome do cliente",
        variant: "filled",
        loading: true,
      },
      {
        type: "number",
        name: "filledNumber",
        label: "Quantidade por caixa",
        variant: "filled",
        loading: true,
      },
      {
        type: "autocomplete",
        name: "filledAutocomplete",
        label: "Responsável",
        loadOptions: searchPeople,
        variant: "filled",
        loading: true,
      },
      { type: "date", name: "filledDate", label: "Repor em", variant: "filled", loading: true },
    ],
  },
  {
    title: "Raio",
    fields: [
      {
        type: "text",
        name: "roundedFull",
        label: "Buscar pedido",
        rounded: "full",
        prependIcon: <SearchIcon />,
        loading: true,
      },
    ],
  },
];

export const Carregando = meta.story({
  render: () => (
    <FormBuilder
      schema={loadingSchema}
      sections={loadingSections}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "`loading`: um traço percorre a borda e o controle fica `aria-busy`, editável.",
      },
    },
  },
});

const readonlySchema = z.object({
  text: z.string().optional(),
  textarea: z.string().optional(),
  number: z.number().optional(),
  autocomplete: z.string().optional(),
  date: z.date().optional(),
  secret: z.string().optional(),
  filled: z.string().optional(),
});

export const SoLeitura = meta.story({
  name: "Só leitura",
  render: () => (
    <FormBuilder
      schema={readonlySchema}
      sections={[
        {
          fields: [
            {
              type: "text",
              name: "text",
              label: "Número do pedido",
              readonly: true,
              clearable: true,
            },
            { type: "textarea", name: "textarea", label: "Observações", readonly: true, rows: 2 },
            { type: "number", name: "number", label: "Quantidade por caixa", readonly: true },
            {
              type: "autocomplete",
              name: "autocomplete",
              label: "Responsável",
              loadOptions: searchPeople,
              readonly: true,
            },
            { type: "date", name: "date", label: "Criado em", readonly: true },
            {
              type: "secret",
              name: "secret",
              label: "Chave de API",
              readonly: true,
            },
            {
              type: "text",
              name: "filled",
              label: "Número do pedido (filled)",
              variant: "filled",
              readonly: true,
            },
          ],
        },
      ]}
      defaultValues={{
        text: "PED-2026-10482",
        textarea: "Entregar pela doca 2, das 8h às 12h.",
        number: 12,
        autocomplete: "u-03",
        date: new Date(2026, 10, 20),
        secret: "sk-live-8f3a2c91",
        filled: "PED-2026-10482",
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "`readonly`: legível e focável, com o fio tracejado e sem o botão de limpar.",
      },
    },
  },
});
