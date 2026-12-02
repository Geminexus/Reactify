import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { AtSignIcon, CircleCheckIcon, SearchIcon } from "lucide-react";
import { z } from "zod";

import { fieldsSchema, oneField, sampleFields } from "./field-stories.fixtures";
import type { FormSection } from "./form-sections";
import { FormBuilder } from "./form-builder";
import { categoryOptions, searchPeople } from "./product-form.fixtures";

/*
 * Visão geral dos 14 tipos de campo: todos juntos, a moldura, os estados e o
 * celular. Cada grupo de tipo tem a própria página: "Texto e número",
 * "Escolha", "Data" e "Segredo e arquivo".
 */
const meta = {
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
        component: `Os 14 tipos de campo do \`FormBuilder\`, sobre os primitivos do kit. O tipo vem da config (\`type\`); um tipo sem entrada no registro não compila. Cada grupo tem a própria página: Texto e número, Escolha, Data, Segredo e arquivo.

**Quando usar**
- \`text\`/\`textarea\`: texto livre; \`text\` com \`mask\` para documento, telefone ou CEP. \`number\`: inteiro ou decimal com setas. \`currency\`: dinheiro, guardado como número. \`slider\`: faixa contínua com o número à vista.
- \`otp\`: código de verificação de N dígitos.
- \`select\` e \`radio\`: escolha única (\`radio\` até ~5 opções, à vista). \`autocomplete\`: escolha com busca, numa lista fixa (\`options\`) ou buscada no servidor (\`loadOptions\`); com \`multiple\`, várias, em chips; com \`allowCreate\`, tags livres.
- \`checkbox\`: aceite ou opção que vale ao salvar. \`switch\`: liga um comportamento. \`date\`: data sem hora, digitada ou no calendário (ou um intervalo, com \`range\`). \`secret\`: chave ou senha, só de escrita. \`file\`: arquivos soltos ou escolhidos, com limites e, se quiser, envio por arquivo.

**Quando não usar**
- Campo solto fora de formulário: use os primitivos (\`Input\`, \`Select\`…).

**Responsividade**
- Abaixo de 768px (\`md\`): a moldura tem 44px de altura (48px em \`comfortable\`) e o texto, 16px, para o celular não dar zoom ao focar. Opções de select, autocomplete, radio, checkbox e switch têm 44px de área de toque.
- A partir de 768px: a moldura tem 36px (40px em \`comfortable\`, 32px em \`compact\`) e o texto volta ao tamanho do corpo.
- Slider com mais de 3 marcas rotuladas mostra só o primeiro e o último rótulo abaixo de 768px.`,
      },
    },
  },
} satisfies Meta<typeof FormBuilder<typeof fieldsSchema>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const TodosComErro: Story = {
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
};

export const Celular: Story = {
  args: { sections: [{ fields: Object.values(sampleFields) }] },
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "Abaixo de 768px: moldura de 44px, texto de 16px e opções com 44px de toque.",
      },
    },
  },
};

// Estados lado a lado: cada campo é opcional, menos o da seção de erro.
const statesSchema = z.object({
  normal: z.string().optional(),
  readonly: z.string().optional(),
  loading: z.string().optional(),
  invalid: z.email("Use um e-mail válido."),
  filledReadonly: z.number().optional(),
  filledLoading: z.date().optional(),
});
type StatesValues = z.infer<typeof statesSchema>;

const statesSections: FormSection<StatesValues>[] = [
  {
    title: "Normal, só leitura e carregando",
    fields: [
      { type: "text", name: "normal", label: "Razão social", colSpan: 12 },
      { type: "text", name: "readonly", label: "Código do cliente", readonly: true },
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

export const Estados: Story = {
  render: () => (
    <FormBuilder
      schema={statesSchema}
      sections={statesSections}
      defaultValues={{
        normal: "Papelaria Central Ltda.",
        readonly: "CLI-00731",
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
          "Os estados de um campo com moldura: normal, só leitura (`readonly`, fio tracejado, segue focável), carregando (`loading`, traço na borda e `aria-busy`, segue editável) e com erro (ícone e texto, depois de enviar). A config não desabilita um campo: o que não se edita é `readonly`, que continua legível; o `disabled` fica nos primitivos.",
      },
    },
  },
};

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

export const Moldura: Story = {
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
        story:
          "A moldura dos campos de texto: `variant` (`outlined` ou `filled`), `density`, `rounded` e os ícones `prependIcon`/`appendIcon`, que ficam dentro da moldura; clicar no ícone foca o campo. Checkbox, switch, radio e slider não têm moldura.",
      },
    },
  },
};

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

export const Carregando: Story = {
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
        story:
          "`loading` nos campos com moldura: um traço percorre a borda, no raio da moldura (no `filled`, só no fio de baixo), e o controle fica `aria-busy`. O campo segue editável. Com movimento reduzido, sem traço: o fio da moldura passa à cor do texto (no `filled`, só o de baixo). Checkbox, switch, radio e slider não têm moldura nem `loading`.",
      },
    },
  },
};

const readonlySchema = z.object({
  text: z.string().optional(),
  textarea: z.string().optional(),
  number: z.number().optional(),
  autocomplete: z.string().optional(),
  date: z.date().optional(),
  secret: z.string().optional(),
  filled: z.string().optional(),
});

export const SoLeitura: Story = {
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
              configured: true,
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
        filled: "PED-2026-10482",
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`readonly` não esmaece (diferente de desabilitado): o campo segue legível, focável e com o valor selecionável, mas não edita. A moldura troca o fio cheio pelo tracejado e perde a sombra; o botão de limpar some. Vale para text, textarea, number, autocomplete, date e secret.",
      },
    },
  },
};
