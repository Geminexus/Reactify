import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { ReactNode } from "react";
import {
  CheckIcon,
  GlobeIcon,
  PackageIcon,
  PhoneIcon,
  ShoppingBagIcon,
  StoreIcon,
} from "lucide-react";
import { z } from "zod";

import { fieldsSchema, oneField } from "./field-stories.fixtures";
import type { FormSection } from "./form-sections";
import { FormBuilder } from "./form-builder";
import { channelOptions } from "./product-form.fixtures";
import { ListItem } from "../data/list/list-item";
import { cn } from "../../lib/utils";

const meta = {
  title: "Formulário/Campos/Escolha",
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
    sections: oneField("select").sections,
    onSubmit: fn(async () => {}),
    submitLabel: "Validar",
  },
  parameters: {
    docs: {
      description: {
        component:
          "`select`, `autocomplete`, `checkbox`, `switch`, `radio` e `slider`. As opções têm 44px de área de toque abaixo de 768px (`md`). O slider com mais de 3 marcas rotuladas mostra só o primeiro e o último rótulo abaixo de 768px. A visão geral está em Formulário/Campos.",
      },
    },
  },
} satisfies Meta<typeof FormBuilder<typeof fieldsSchema>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Select: Story = {};

export const Autocomplete: Story = {
  args: oneField("autocomplete"),
  parameters: {
    docs: {
      description: {
        story:
          "`loadOptions` com 400ms de rede fictícia: a busca roda ao abrir a lista e a cada tecla, a moldura fica `loading` enquanto a resposta mais recente não chega e uma resposta antiga nunca troca a lista.",
      },
    },
  },
};

export const AutocompleteMultiplo: Story = {
  name: "Autocomplete múltiplo",
  args: {
    ...oneField("channels"),
    defaultValues: { channels: ["online-store", "marketplace"] },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`multiple`: cada escolha vira um Chip; o fechar do Chip tira o valor. Com `options`, o texto digitado filtra a lista fixa.",
      },
    },
  },
};

const channelIcons: Record<string, ReactNode> = {
  "online-store": <GlobeIcon />,
  marketplace: <ShoppingBagIcon />,
  "physical-store": <StoreIcon />,
  wholesale: <PackageIcon />,
  "phone-sales": <PhoneIcon />,
};

/** Caixa de marcar só visual: a escolha quem diz é a opção (`aria-selected`). */
function CheckboxMark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-4 items-center justify-center rounded-xs border border-input",
        checked && "border-primary bg-primary text-primary-foreground",
      )}
    >
      {checked && <CheckIcon className="size-3" />}
    </span>
  );
}

const renderItemSchema = z.object({
  withIcon: z.array(z.string()).optional(),
  withCheckbox: z.array(z.string()).optional(),
});

export const AutocompleteRenderItem: Story = {
  name: "Autocomplete com renderItem",
  render: () => (
    <FormBuilder
      schema={renderItemSchema}
      sections={[
        {
          fields: [
            {
              type: "autocomplete",
              name: "withIcon",
              label: "Canais (com ícone)",
              multiple: true,
              options: channelOptions,
              renderItem: (option, { selected }) => (
                <ListItem
                  density="compact"
                  icon={channelIcons[option.value]}
                  title={option.label}
                  meta={selected ? <CheckIcon className="size-4" aria-hidden /> : undefined}
                  selected={selected}
                />
              ),
            },
            {
              type: "autocomplete",
              name: "withCheckbox",
              label: "Canais (com caixa de marcar)",
              multiple: true,
              options: channelOptions,
              renderItem: (option, { selected }) => (
                <ListItem
                  density="compact"
                  icon={<CheckboxMark checked={selected} />}
                  title={option.label}
                  selected={selected}
                />
              ),
            },
          ],
        },
      ]}
      defaultValues={{ withIcon: ["online-store"], withCheckbox: ["wholesale"] }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`renderItem(option, { selected, active })` desenha a opção; aqui, um `ListItem` com ícone ou com uma caixa de marcar visual. O papel de opção e o teclado continuam do campo.",
      },
    },
  },
};

const tagsSchema = z.object({ tags: z.array(z.string()).optional() });

export const AutocompleteTags: Story = {
  name: "Autocomplete com tags (allowCreate)",
  render: () => (
    <FormBuilder
      schema={tagsSchema}
      sections={[
        {
          fields: [
            {
              type: "autocomplete",
              name: "tags",
              label: "Etiquetas",
              hint: "Escolha uma sugestão ou digite uma nova e tecle Enter.",
              multiple: true,
              allowCreate: true,
              clearable: true,
              options: [
                { value: "financeiro", label: "financeiro" },
                { value: "juridico", label: "jurídico" },
                { value: "urgente", label: "urgente" },
              ],
            },
          ],
        },
      ]}
      defaultValues={{ tags: ["urgente"] }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("combobox", { name: "Etiquetas" }), "contratos{Enter}");
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Remover contratos" })).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story:
          "`allowCreate` com `multiple`: Enter com um texto que não é rótulo de opção guarda o próprio texto como valor.",
      },
    },
  },
};

export const Checkbox: Story = { args: oneField("checkbox") };

export const Switch: Story = { args: { ...oneField("switch"), defaultValues: { switch: true } } };

export const Radio: Story = {
  args: { ...oneField("radio"), defaultValues: { radio: "standard" } },
};

export const Slider: Story = { args: { ...oneField("slider"), defaultValues: { slider: 15 } } };

// Radio: o indicador cresce ao trocar de opção (duração rápida, curva de entrada) e o anterior sai mais curto.
export const RadioTransicao: Story = {
  name: "Radio com transição",
  args: { ...oneField("radio"), defaultValues: { radio: "pickup" } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: /Expressa/ }));
    await expect(canvas.getByRole("radio", { name: /Expressa/ })).toBeChecked();
  },
  parameters: {
    docs: {
      description: {
        story:
          "Ao trocar de opção, o ponto do indicador cresce de 50% a 100% com fade e a cor do aro troca, na duração `fast` e na curva de entrada; o ponto da opção anterior sai na duração `press` e na curva de saída. Sem deslocar nada no layout. Com movimento reduzido, a troca é direta.",
      },
    },
  },
};

// Slider: marcas, snap, intervalo e valor sempre à vista.
const levelMarks = [
  { value: 0, label: "Baixa" },
  { value: 25, label: "25" },
  { value: 50, label: "Média" },
  { value: 75, label: "75" },
  { value: 100, label: "Alta" },
];

const sliderSchema = z.object({
  plain: z.number(),
  snap: z.number(),
  window: z.tuple([z.number(), z.number()]).refine(([from, to]) => from <= to),
  always: z.number(),
});
type SliderValues = z.infer<typeof sliderSchema>;

const sliderSections: FormSection<SliderValues>[] = [
  {
    fields: [
      {
        type: "slider",
        name: "plain",
        label: "Prioridade (marcas)",
        hint: "As marcas só orientam; o valor é livre.",
        marks: levelMarks,
      },
      {
        type: "slider",
        name: "snap",
        label: "Nível de reposição (snap)",
        hint: "As setas e o arraste ficam nas marcas.",
        marks: levelMarks,
        snap: true,
      },
      {
        type: "slider",
        name: "window",
        label: "Faixa de preço (intervalo)",
        range: true,
        marks: [
          { value: 0, label: "0" },
          { value: 100, label: "100" },
        ],
      },
      {
        type: "slider",
        name: "always",
        label: "Limite (valor sempre à vista)",
        showValue: "always",
      },
    ],
  },
];

export const SliderMarcas: Story = {
  name: "Slider com marcas, snap e intervalo",
  render: () => (
    <FormBuilder
      schema={sliderSchema}
      sections={sliderSections}
      defaultValues={{ plain: 40, snap: 50, window: [20, 70], always: 30 }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`marks` desenha a régua com rótulos opcionais (abaixo de 768px, com mais de 3 rótulos, só o primeiro e o último). `snap` prende o valor às marcas. `range` dá dois polegares e um valor `[de, até]`. O balão do valor aparece ao arrastar, ao passar o mouse e ao focar pelo teclado; `showValue="always"` o deixa sempre à vista.',
      },
    },
  },
};
