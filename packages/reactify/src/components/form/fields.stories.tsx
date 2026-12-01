import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { AtSignIcon, CircleCheckIcon, SearchIcon } from "lucide-react";
import { z } from "zod";

import { capabilityOptions, modelOptions, searchPeople } from "./agent-form.fixtures";
import type { FieldConfig, FormSection } from "./field-types";
import { FormBuilder } from "./form-builder";

/*
 * Uma página com os 12 tipos de campo do registro. Cada story é um
 * `FormBuilder` de um campo só: o campo nunca se usa solto, sempre pela config.
 */
const schema = z.object({
  text: z.string().min(1),
  textarea: z.string().min(1),
  number: z.number().int().min(2).max(50),
  select: z.string().min(1),
  autocomplete: z.string().min(1),
  multiselect: z.array(z.string()).min(1),
  checkbox: z.literal(true),
  switch: z.boolean().optional(),
  radio: z.enum(["supervisionado", "semi", "autonomo"]),
  slider: z.number().min(0).max(2),
  date: z.string().min(1),
  secret: z.string().min(20),
});
type Values = z.infer<typeof schema>;

const fields: Record<keyof Values, FieldConfig<Values>> = {
  text: { type: "text", name: "text", label: "Nome do agente", placeholder: "Triagem de chamados" },
  textarea: {
    type: "textarea",
    name: "textarea",
    label: "Instruções",
    help: "O que o agente faz, em frases curtas.",
  },
  number: { type: "number", name: "number", label: "Máximo de passos", min: 2, max: 50 },
  select: { type: "select", name: "select", label: "Modelo", options: modelOptions },
  autocomplete: {
    type: "autocomplete",
    name: "autocomplete",
    label: "Responsável",
    help: "Busca no servidor enquanto você digita.",
    loadOptions: searchPeople,
  },
  multiselect: {
    type: "multiselect",
    name: "multiselect",
    label: "Capacidades",
    options: capabilityOptions,
  },
  checkbox: {
    type: "checkbox",
    name: "checkbox",
    label: "Li e aceito a política de uso de dados",
  },
  switch: { type: "switch", name: "switch", label: "Avisar quando a execução terminar" },
  radio: {
    type: "radio",
    name: "radio",
    label: "Autonomia",
    options: [
      { value: "supervisionado", label: "Supervisionado", description: "Pede aprovação sempre." },
      { value: "semi", label: "Semiautônomo", description: "Pede aprovação nas ações sensíveis." },
      { value: "autonomo", label: "Autônomo", description: "Age sozinho dentro da política." },
    ],
  },
  slider: {
    type: "slider",
    name: "slider",
    label: "Temperatura",
    min: 0,
    max: 2,
    step: 0.1,
  },
  date: { type: "date", name: "date", label: "Revisar em" },
  secret: {
    type: "secret",
    name: "secret",
    label: "Chave de API",
    help: "Guardada cifrada; ninguém consegue ler depois de salva.",
  },
};

const meta = {
  title: "Formulário/Campos",
  component: FormBuilder<typeof schema>,
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: {
    schema,
    sections: [{ fields: [fields.text] }],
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
        component: `Os 12 tipos de campo do \`FormBuilder\`, sobre os primitivos do kit. O tipo vem da config (\`type\`); um tipo sem entrada no registro não compila.

**Quando usar**
- \`text\`/\`textarea\`: texto livre. \`number\`: inteiro ou decimal com setas. \`slider\`: faixa contínua com o número à vista.
- \`select\` e \`radio\`: escolha única (\`radio\` até ~5 opções, à vista). \`multiselect\`: várias, com busca e chips. \`autocomplete\`: escolha única em lista grande buscada no servidor.
- \`checkbox\`: aceite ou opção que vale ao salvar. \`switch\`: liga um comportamento. \`date\`: data sem hora. \`secret\`: chave ou senha, só de escrita.

**Quando não usar**
- Campo solto fora de formulário: use os primitivos (\`Input\`, \`Select\`…).`,
      },
    },
  },
} satisfies Meta<typeof FormBuilder<typeof schema>>;

export default meta;
type Story = StoryObj<typeof meta>;

const one = (name: keyof Values): Story["args"] => ({ sections: [{ fields: [fields[name]] }] });

export const Playground: Story = {};

export const Textarea: Story = { args: one("textarea") };

export const Numero: Story = {
  name: "Número",
  args: { ...one("number"), defaultValues: { number: 12 } },
};

export const Select: Story = { args: one("select") };

export const Autocomplete: Story = { args: one("autocomplete") };

export const Multiselect: Story = {
  args: { ...one("multiselect"), defaultValues: { multiselect: ["read-files", "open-ticket"] } },
};

export const Checkbox: Story = { args: one("checkbox") };

export const Switch: Story = { args: { ...one("switch"), defaultValues: { switch: true } } };

export const Radio: Story = { args: { ...one("radio"), defaultValues: { radio: "semi" } } };

export const Slider: Story = { args: { ...one("slider"), defaultValues: { slider: 0.7 } } };

export const Data: Story = { args: { ...one("date"), defaultValues: { date: "2027-01-15" } } };

export const Segredo: Story = { args: one("secret") };

export const SegredoDefinido: Story = {
  name: "Segredo definido",
  args: {
    sections: [
      { fields: [{ type: "secret", name: "secret", label: "Chave de API", configured: true }] },
    ],
  },
  parameters: {
    docs: {
      description: {
        story: 'Já existe um valor no servidor: o campo mostra "Definido" e o botão Substituir.',
      },
    },
  },
};

export const TodosComErro: Story = {
  name: "Todos com erro",
  args: { sections: [{ fields: Object.values(fields) }] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Validar" }));
    await expect(await canvas.findByRole("textbox", { name: "Nome do agente" })).toHaveAttribute(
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
  filledDate: z.string().optional(),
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
        placeholder: "Buscar agente",
        prependIcon: <SearchIcon />,
      },
      {
        type: "text",
        name: "outlinedComfortable",
        label: "Confortável",
        placeholder: "Buscar agente",
        density: "comfortable",
        prependIcon: <SearchIcon />,
      },
      {
        type: "text",
        name: "outlinedCompact",
        label: "Compacta",
        placeholder: "Buscar agente",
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
        label: "Modelo",
        options: modelOptions,
        variant: "filled",
      },
      { type: "number", name: "filledNumber", label: "Máximo de passos", variant: "filled" },
      { type: "date", name: "filledDate", label: "Revisar em", variant: "filled" },
      { type: "textarea", name: "filledTextarea", label: "Instruções", variant: "filled" },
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

export const Celular: Story = {
  args: { sections: [{ fields: Object.values(fields) }] },
  globals: { viewport: { value: "celular", isRotated: false } },
};
