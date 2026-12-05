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
          "`select`, `autocomplete`, `checkbox`, `switch`, `radio` e `slider`. As opções têm 44px de área de toque abaixo de 768px (`md`). O slider com mais de 3 marcas rotuladas mostra só o primeiro e o último rótulo abaixo de 768px. A visão geral está em Formulário/Campos.",
      },
    },
  },
});

export const Select = meta.story();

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
        story:
          'Produtos da API com `id` numérico, que volta número no envio. `group` junta por categoria, `description` traz o SKU e `disabled` trava o sem estoque. Com `multiple`, o gatilho mostra 2 rótulos e "+N".',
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
        story:
          "A opção sem estoque aparece, mas não se escolhe: o título esmaece e a descrição, com o motivo, fica legível.",
      },
    },
  },
});

export const Autocomplete = meta.story({
  args: oneField("autocomplete"),
  parameters: {
    docs: {
      description: {
        story:
          "`loadOptions` com 400ms de rede fictícia: a busca roda ao abrir a lista e a cada tecla, a moldura fica `loading` enquanto a resposta mais recente não chega e uma resposta antiga nunca troca a lista.",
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
        story:
          "`multiple`: cada escolha vira um Chip; o fechar do Chip tira o valor. Com `options`, o texto digitado filtra a lista fixa.",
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
        story:
          "`renderItem(option, { selected, active })` desenha a opção; aqui, um `ListItem` com ícone ou com uma caixa de marcar visual. O papel de opção e o teclado continuam do campo.",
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
        story:
          "`allowCreate` com `multiple`: um texto que não é rótulo de opção ganha o item “Criar”, escolhido por seta, clique ou Enter; a criada fica na lista, marcada.",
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

// Radio: o indicador cresce ao trocar de opção (duração rápida, curva de entrada) e o anterior sai mais curto.
export const RadioTransicao = meta.story({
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
        story:
          "Com `options`, o checkbox vira um grupo e o valor é a lista dos `value` marcados. `inline` põe as opções em linha a partir de `md`; no celular seguem em coluna, com 44px de alvo.",
      },
    },
  },
});

const orderTypeSchema = z.object({ invoice: z.string().optional() });

export const SimOuNao = meta.story({
  name: "Sim ou não (radio em linha)",
  render: () => (
    <FormBuilder
      schema={orderTypeSchema}
      sections={[
        {
          fields: [
            {
              type: "radio",
              name: "invoice",
              label: "Emitir nota fiscal?",
              inline: true,
              options: [
                { value: "yes", label: "Sim" },
                { value: "no", label: "Não" },
              ],
            },
          ],
        },
      ]}
      defaultValues={{ invoice: "yes" }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Não" }));
    await expect(canvas.getByRole("radio", { name: "Não" })).toBeChecked();
  },
  parameters: {
    docs: {
      description: {
        story:
          "`inline` no radio: as opções ficam lado a lado a partir de `md` (768px) e em coluna abaixo disso.",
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
        story:
          "`maxChips` mostra os primeiros chips e junta o resto num botão “+N”, que abre a lista. `filter` próprio acha o cliente também pelo CNPJ da descrição; `minQueryLength` faz o mesmo papel para `loadOptions`, segurando a busca até o texto ter o tamanho dado.",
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
        story:
          '`marks` desenha a régua com rótulos opcionais (abaixo de 768px, com mais de 3 rótulos, só o primeiro e o último). `snap` prende o valor às marcas. `range` dá dois polegares e um valor `[de, até]`. O balão do valor aparece ao arrastar, ao passar o mouse e ao focar pelo teclado; `showValue="always"` o deixa sempre à vista.',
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
        story:
          "`formatValue` troca o texto do balão (aqui, `30%`); sem ele, vale o número formatado pelo `locale`.",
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
        story:
          "Partes próprias de cada tipo, na config, somadas às da moldura (`fieldParts`): `select` com `popup` e `option` (`SelectField`); `autocomplete` com `popup`, `option`, `chip` e `empty` (`AutocompleteField`); `radio` com `option` (`RadioField`); `slider` com `track`, `indicator` e `thumb` (`SliderField`); `checkbox` e `switch` com `control`, a caixa e o interruptor (`CheckboxField` e `SwitchField`). Nos padrões, cada tipo tem a própria chave. A régua do slider tem a altura no prefixo `data-horizontal:`, e a classe própria usa o mesmo prefixo. As opções têm 44px abaixo de 768px (`md`) e 32px a partir dele.",
      },
    },
  },
});
