import { expect, fn, userEvent, waitFor, within } from "storybook/test";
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
import type { FormSection } from "@geminexus/reactify/components/form/form-sections";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import { categoryOptions, channelOptions } from "./product-form.fixtures";
import { ListItem } from "@geminexus/reactify/components/data/list/list-item";
import { cn } from "@geminexus/reactify/helpers";
import preview from "../../.storybook/preview";

const meta = preview.meta({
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
          "Os campos de escolha: `select`, `autocomplete`, `checkbox`, `switch`, `radio` e `slider`.",
      },
    },
  },
});

export const Playground = meta.story();

/** Produtos do catálogo, como a API os devolve: `id` numérico e a categoria. */
const catalog = [
  { id: 101, nome: "Caneca esmaltada 350 ml", sku: "CAN-350", categoria: "Cozinha", estoque: 42 },
  { id: 102, nome: "Jogo de facas inox", sku: "FAC-06", categoria: "Cozinha", estoque: 0 },
  { id: 103, nome: "Tábua de bambu", sku: "TAB-40", categoria: "Cozinha", estoque: 18 },
  {
    id: 204,
    nome: "Luminária de mesa articulada",
    sku: "LUM-ART",
    categoria: "Escritório",
    estoque: 7,
  },
  { id: 205, nome: "Organizador de gaveta", sku: "ORG-03", categoria: "Escritório", estoque: 25 },
  { id: 301, nome: "Vaso autoirrigável", sku: "VAS-AI", categoria: "Jardim", estoque: 12 },
];

const productOptions = catalog.map((product) => ({
  value: product.id,
  label: product.nome,
  description: product.estoque > 0 ? `SKU ${product.sku}` : `SKU ${product.sku} · sem estoque`,
  group: product.categoria,
  disabled: product.estoque === 0,
}));

export const SelectMultiploComGrupos = meta.story({
  name: "Select múltiplo com grupos",
  render: () => (
    <FormBuilder
      schema={z.object({ produtos: z.array(z.number()).min(1) })}
      sections={[
        {
          fields: [
            {
              type: "select",
              name: "produtos",
              label: "Produtos do pedido",
              hint: "Os sem estoque aparecem, mas não se escolhem.",
              multiple: true,
              clearable: true,
              options: productOptions,
            },
          ],
        },
      ]}
      defaultValues={{ produtos: [101, 204, 301] }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("combobox", { name: /Produtos do pedido/ });
    await expect(trigger).toHaveTextContent(
      "Caneca esmaltada 350 ml, Luminária de mesa articulada +1",
    );
    await userEvent.click(trigger);
    const kitchen = await page.findByRole("group", { name: "Cozinha" });
    await expect(
      within(kitchen).getByRole("option", { name: /Jogo de facas inox/ }),
    ).toHaveAttribute("aria-disabled", "true");
    // Fecha a lista para o fim da story não ter o fundo inerte.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("listbox")).toBeNull());
  },
  parameters: {
    docs: {
      description: {
        story: "Com `multiple`, `group` e uma opção `disabled`: o gatilho mostra 2 rótulos e “+N”.",
      },
    },
  },
});

/** A opacidade efetiva de um elemento: o produto da dele com a dos ancestrais. */
function renderedOpacity(element: HTMLElement) {
  let opacity = 1;
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    opacity *= Number(getComputedStyle(node).opacity);
  }
  return opacity;
}

export const AutocompleteOpcaoIndisponivel = meta.story({
  name: "Autocomplete com opção indisponível",
  render: () => (
    <FormBuilder
      schema={z.object({ produto: z.number().nullable() })}
      sections={[
        {
          fields: [
            {
              type: "autocomplete",
              name: "produto",
              label: "Produto",
              options: productOptions,
            },
          ],
        },
      ]}
      defaultValues={{ produto: null }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.type(canvas.getByRole("combobox", { name: /Produto/ }), "facas");
    const option = await page.findByRole("option", { name: /Jogo de facas inox/ });
    await expect(option).toHaveAttribute("aria-disabled", "true");
    // O título esmaece; a descrição, com o motivo, fica com o contraste normal.
    await expect(renderedOpacity(within(option).getByText("Jogo de facas inox"))).toBe(0.5);
    await expect(renderedOpacity(within(option).getByText(/sem estoque/))).toBe(1);
    await userEvent.keyboard("{Escape}");
  },
  parameters: {
    docs: {
      description: {
        story: "A opção desabilitada esmaece o título; a descrição, com o motivo, fica legível.",
      },
    },
  },
});

export const Autocomplete = meta.story({
  args: oneField("autocomplete"),
  parameters: {
    docs: {
      description: {
        story: "Com `loadOptions` (400ms de rede fictícia): a moldura carrega a cada busca.",
      },
    },
  },
});

export const AutocompleteMultiplo = meta.story({
  name: "Autocomplete múltiplo",
  args: {
    ...oneField("channels"),
    defaultValues: { channels: ["online-store", "marketplace"] },
  },
  parameters: {
    docs: {
      description: {
        story: "`multiple`: cada escolha vira um Chip com fechar.",
      },
    },
  },
});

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

export const AutocompleteRenderItem = meta.story({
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
        story: "`renderItem` desenha a opção: com ícone ou com uma caixa de marcar visual.",
      },
    },
  },
});

const tagsSchema = z.object({ tags: z.array(z.string()).optional() });

export const AutocompleteTags = meta.story({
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
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.type(canvas.getByRole("combobox", { name: "Etiquetas" }), "contratos{Enter}");
    await expect(
      await canvas.findByRole("button", { name: "Remover contratos" }),
    ).toBeInTheDocument();
    // Escape só com a lista aberta: com ela fechada, o Escape zera a seleção do `multiple`.
    await page.findByRole("listbox");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("listbox")).toBeNull());
    await expect(
      await canvas.findByRole("button", { name: "Remover contratos" }),
    ).toBeInTheDocument();
    // Reabre a lista: a criada está nela, marcada.
    await userEvent.type(canvas.getByRole("combobox", { name: "Etiquetas" }), "{ArrowDown}");
    await expect(
      await page.findByRole("option", { name: "contratos", selected: true }),
    ).toBeInTheDocument();
    // Fecha a lista para o fim da story não ter o fundo inerte.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("listbox")).toBeNull());
  },
  parameters: {
    docs: {
      description: {
        story: "`allowCreate` com `multiple`: o texto novo vira etiqueta e fica na lista, marcado.",
      },
    },
  },
});

export const Checkbox = meta.story({ args: oneField("checkbox") });

export const Switch = meta.story({
  args: { ...oneField("switch"), defaultValues: { switch: true } },
});

export const Radio = meta.story({
  args: { ...oneField("radio"), defaultValues: { radio: "standard" } },
});

export const Slider = meta.story({
  args: { ...oneField("slider"), defaultValues: { slider: 15 } },
});

const noticeSchema = z.object({ channels: z.array(z.string()) });

export const CanaisDeAviso = meta.story({
  name: "Canais de aviso (checkbox em grupo)",
  render: () => (
    <FormBuilder
      schema={noticeSchema}
      sections={[
        {
          fields: [
            {
              type: "checkbox",
              name: "channels",
              label: "Avisar o cliente por",
              hint: "O aviso sai quando o pedido muda de situação.",
              inline: true,
              options: [
                { value: "email", label: "E-mail" },
                { value: "sms", label: "SMS" },
                { value: "whatsapp", label: "WhatsApp" },
                { value: "push", label: "Notificação no app", disabled: true },
              ],
            },
          ],
        },
      ]}
      defaultValues={{ channels: ["email"] }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "SMS" }));
    await expect(canvas.getByRole("checkbox", { name: "SMS" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "E-mail" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Notificação no app" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  },
  parameters: {
    docs: {
      description: {
        story: "Checkbox em grupo, em linha a partir de `md`, com uma opção desabilitada.",
      },
    },
  },
});

const customerOptions = [
  { value: "c-01", label: "Padaria Estrela", description: "CNPJ 11.222.333/0001-44" },
  { value: "c-02", label: "Mercado Sol", description: "CNPJ 55.666.777/0001-88" },
  { value: "c-03", label: "Café Aurora", description: "CNPJ 12.345.678/0001-90" },
  { value: "c-04", label: "Empório Lua", description: "CNPJ 98.765.432/0001-10" },
  { value: "c-05", label: "Mercearia Norte", description: "CNPJ 22.333.444/0001-55" },
  { value: "c-06", label: "Hortifruti Vale", description: "CNPJ 33.444.555/0001-66" },
];

const customersSchema = z.object({ customers: z.array(z.string()).optional() });

export const ClientesComLimite = meta.story({
  name: "Clientes com limite de chips (maxChips)",
  render: () => (
    <FormBuilder
      schema={customersSchema}
      sections={[
        {
          fields: [
            {
              type: "autocomplete",
              name: "customers",
              label: "Clientes da campanha",
              hint: "Busque pelo nome ou pelo CNPJ.",
              multiple: true,
              maxChips: 2,
              clearable: true,
              options: customerOptions,
              filter: (option, query) =>
                `${option.label} ${option.description ?? ""}`
                  .toLowerCase()
                  .includes(query.toLowerCase()),
            },
          ],
        },
      ]}
      defaultValues={{ customers: ["c-01", "c-02", "c-03", "c-04"] }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("button", { name: /^Remover / })).toHaveLength(2);
    await expect(
      canvas.getByRole("button", { name: "+2, mostrar mais escolhas" }),
    ).toHaveTextContent("+2");
  },
  parameters: {
    docs: {
      description: {
        story: "Muitas escolhas: `maxChips` junta o resto num botão “+N”.",
      },
    },
  },
});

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

export const SliderMarcas = meta.story({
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
        story: "As variantes do slider: `marks`, `snap`, `range` e `showValue`.",
      },
    },
  },
});

export const DescontoEmPorcentagem = meta.story({
  name: "Slider com valor em porcentagem",
  render: () => (
    <FormBuilder
      schema={z.object({ discount: z.number().min(0).max(100) })}
      sections={[
        {
          fields: [
            {
              type: "slider",
              name: "discount",
              label: "Desconto do pedido",
              showValue: "always",
              formatValue: (value) => `${value}%`,
            },
          ],
        },
      ]}
      defaultValues={{ discount: 30 }}
      onSubmit={fn(async () => {})}
      submitLabel="Aplicar"
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("30%")).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story: "`formatValue` troca o texto do balão (aqui, `30%`).",
      },
    },
  },
});

const orderOptionsSchema = z.object({
  category: z.string().min(1),
  channels: z.array(z.string()).min(1),
  shipping: z.enum(["pickup", "standard", "express"]),
  discount: z.number().min(0).max(30),
  giftWrap: z.boolean().optional(),
  notifyCustomer: z.boolean().optional(),
});

export const Customizado = meta.story({
  render: () => (
    <FormBuilder
      schema={orderOptionsSchema}
      sections={[
        {
          fields: [
            {
              type: "select",
              name: "category",
              label: "Categoria do pedido",
              options: categoryOptions,
              classNames: { popup: "min-w-64", option: "font-medium" },
            },
            {
              type: "autocomplete",
              name: "channels",
              label: "Canais de venda",
              multiple: true,
              options: channelOptions,
              classNames: { chip: "font-medium", option: "rounded-md", empty: "italic" },
            },
            {
              type: "radio",
              name: "shipping",
              label: "Modalidade de entrega",
              options: [
                { value: "pickup", label: "Retirada na loja", description: "Sem custo." },
                { value: "standard", label: "Padrão", description: "Até 5 dias úteis." },
                { value: "express", label: "Expressa", description: "Até 2 dias úteis." },
              ],
              classNames: { option: "rounded-sm px-2 hover:bg-muted", label: "font-medium" },
            },
            {
              type: "slider",
              name: "discount",
              label: "Desconto do pedido (%)",
              max: 30,
              showValue: "always",
              classNames: { track: "data-horizontal:h-2", thumb: "border-2" },
            },
            {
              type: "checkbox",
              name: "giftWrap",
              label: "Embrulhar para presente",
              classNames: { control: "rounded-full", label: "font-medium" },
            },
            {
              type: "switch",
              name: "notifyCustomer",
              label: "Avisar o cliente quando o pedido sair do depósito",
              classNames: { control: "shadow-sm", label: "font-medium" },
            },
          ],
        },
      ]}
      defaultValues={{
        category: "kitchen",
        channels: ["online-store", "marketplace", "physical-store"],
        shipping: "standard",
        discount: 10,
        giftWrap: true,
        notifyCustomer: true,
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "`classNames` nas partes próprias de cada tipo, somadas às da moldura.",
      },
    },
  },
});
