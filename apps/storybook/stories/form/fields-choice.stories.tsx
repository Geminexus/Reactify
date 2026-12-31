import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { z } from "zod";

import { fieldsSchema, oneField } from "./field-stories.fixtures";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import { categoryOptions, channelOptions } from "./product-form.fixtures";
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
          "Os campos de escolha: `select`, `autocomplete`, `checkbox`, `switch`, `radio`, `slider` e `color`.",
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
      defaultValues={{ produtos: [101, 103, 301] }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("combobox", { name: /Produtos do pedido/ });
    await expect(trigger).toHaveTextContent("Caneca esmaltada 350 ml, Tábua de bambu +1");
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

export const SelectMultiploNoCelular = meta.story({
  name: "Select múltiplo no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  render: () => (
    <FormBuilder
      schema={z.object({ produtos: z.array(z.number()) })}
      sections={[
        {
          fields: [
            {
              type: "select",
              name: "produtos",
              label: "Produtos do pedido",
              multiple: true,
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
    // Os rótulos não cabem em 390px: o gatilho resume em contagem, sem
    // cortar o texto em silêncio.
    await waitFor(() => expect(canvas.getByText("3 selecionadas")).toBeVisible());
    const value = canvasElement.querySelector<HTMLElement>("[data-slot=select-value]");
    for (const node of value?.querySelectorAll<HTMLElement>("span") ?? []) {
      if (getComputedStyle(node).visibility === "hidden") continue;
      await expect(node.scrollWidth).toBeLessThanOrEqual(node.clientWidth + 1);
    }
  },
  parameters: {
    docs: {
      description: {
        story:
          "Quando os rótulos escolhidos não cabem no gatilho, ele mostra a contagem (“3 selecionadas”) no lugar de cortar o texto.",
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
    // Espera a lista terminar de entrar: no meio da animação a opacidade do
    // popup ainda é menor que 1, e a medida sai errada sob carga.
    await waitFor(() => expect(renderedOpacity(within(option).getByText(/sem estoque/))).toBe(1));
    await expect(renderedOpacity(within(option).getByText("Jogo de facas inox"))).toBe(0.5);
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

const shippingSchema = z.object({ shipping: z.string() });

export const Cards = meta.story({
  name: "Radio em cartões",
  render: () => (
    <FormBuilder
      schema={shippingSchema}
      sections={[
        {
          fields: [
            {
              type: "radio",
              name: "shipping",
              label: "Plano de entrega",
              layout: "cards",
              options: [
                { value: "padrao", label: "Padrão", description: "Até 5 dias úteis · grátis" },
                { value: "expressa", label: "Expressa", description: "Em 24 horas · R$ 19,90" },
                {
                  value: "agendada",
                  label: "Agendada",
                  description: "Escolha o dia e a faixa de horário da entrega no endereço",
                },
                {
                  value: "retirada",
                  label: "Retirada na loja",
                  disabled: "Sem loja na sua região",
                },
              ],
            },
          ],
        },
      ]}
      defaultValues={{ shipping: "padrao" }}
      onSubmit={fn(async () => {})}
      submitLabel="Continuar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Em 24 horas · R$ 19,90"));
    await expect(canvas.getByRole("radio", { name: /^Expressa/ })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: /^Padrão/ })).not.toBeChecked();
  },
  parameters: {
    docs: {
      description: {
        story:
          '`layout: "cards"`: cada opção é um cartão clicável inteiro, com o botão no fim e a borda em destaque quando marcado.',
      },
    },
  },
});

export const CardsBotaoNoComeco = meta.story({
  name: "Radio em cartões, botão no começo",
  render: () => (
    <FormBuilder
      schema={shippingSchema}
      sections={[
        {
          fields: [
            {
              type: "radio",
              name: "shipping",
              label: "Plano de entrega",
              layout: "cards",
              indicatorPlacement: "start",
              options: [
                { value: "padrao", label: "Padrão", description: "Até 5 dias úteis · grátis" },
                { value: "expressa", label: "Expressa", description: "Em 24 horas · R$ 19,90" },
              ],
            },
          ],
        },
      ]}
      defaultValues={{ shipping: "expressa" }}
      onSubmit={fn(async () => {})}
      submitLabel="Continuar"
    />
  ),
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
              // Rótulo e descrição são nó: a busca lê o texto deles.
              filter: (option, query) =>
                `${option.textValue ?? String(option.label)} ${typeof option.description === "string" ? option.description : ""}`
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

export const SliderEscalaEVertical = meta.story({
  name: "Slider com escala logarítmica e régua em pé",
  parameters: {
    docs: {
      description: {
        story:
          '`scale: "log"` dá precisão no começo de uma faixa larga; `orientation: "vertical"` põe a régua em pé, com as marcas ao lado.',
      },
    },
  },
  render: () => (
    <FormBuilder
      schema={z.object({ price: z.number(), volume: z.number() })}
      sections={[
        {
          fields: [
            {
              type: "slider",
              name: "price",
              label: "Preço máximo",
              min: 10,
              max: 10000,
              step: 10,
              scale: "log",
              showValue: "always",
              formatValue: (value) => `R$ ${value}`,
              marks: [
                { value: 10, label: "R$ 10" },
                { value: 100, label: "R$ 100" },
                { value: 1000, label: "R$ 1 mil" },
                { value: 10000, label: "R$ 10 mil" },
              ],
            },
            {
              type: "slider",
              name: "volume",
              label: "Volume do alerta",
              orientation: "vertical",
              formatValue: (value) => `${value}%`,
              marks: [
                { value: 0, label: "Mudo" },
                { value: 50, label: "Médio" },
                { value: 100, label: "Máximo" },
              ],
            },
          ],
        },
      ]}
      defaultValues={{ price: 100, volume: 60 }}
      onSubmit={fn(async () => {})}
      submitLabel="Salvar"
    />
  ),
  // O crítico: o leitor de tela ouve o valor da escala, e a régua em pé diz a orientação.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // O polegar só entra na árvore de acessibilidade depois de a régua medir o layout.
    const price = await canvas.findByRole("slider", { name: "Preço máximo" });
    await expect(price).toHaveAttribute("aria-valuetext", "R$ 100");
    const volume = await canvas.findByRole("slider", { name: "Volume do alerta" });
    await expect(volume).toHaveAttribute("aria-orientation", "vertical");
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

export const Cor = meta.story({
  args: {
    sections: [
      {
        fields: [
          {
            type: "color",
            name: "color",
            label: "Cor da etiqueta",
            hint: "Digite em hex, rgb() ou hsl(), ou escolha no painel.",
            alpha: true,
            clearable: true,
            swatches: [
              { value: "#1D4ED8", label: "Azul" },
              { value: "#16A34A", label: "Verde" },
              { value: "#F59E0B", label: "Âmbar" },
              { value: "#DC2626", label: "Vermelho" },
            ],
            classNames: { swatch: "rounded-full", popup: "shadow-lg" },
          },
        ],
      },
    ],
    defaultValues: { color: "#1D4ED8" },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // O painel vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const input = canvas.getByRole("textbox", { name: "Cor da etiqueta" });

    // O texto em outra notação é convertido ao sair da moldura (o primeiro
    // Tab vai ao botão de limpar, ainda dentro dela).
    await userEvent.clear(input);
    await userEvent.type(input, "rgb(22, 163, 74)");
    await userEvent.tab();
    await userEvent.tab();
    await expect(input).toHaveValue("#16A34A");

    await userEvent.click(canvas.getByRole("button", { name: "Escolher cor" }));
    const palette = await body.findByRole("group", { name: "Paleta" });
    await expect(within(palette).getByRole("button", { name: "Verde" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(within(palette).getByRole("button", { name: "Âmbar" }));
    await expect(input).toHaveValue("#F59E0B");

    // O trilho de matiz anda pelas setas.
    const hue = body.getByRole("slider", { name: "Matiz" });
    hue.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(input).not.toHaveValue("#F59E0B"));
  },
  parameters: {
    docs: {
      description: {
        story:
          "O campo `color`: texto digitável, painel com área, trilhos de matiz e opacidade e paleta, com `classNames` nas partes `swatch` e `popup`.",
      },
    },
  },
});
