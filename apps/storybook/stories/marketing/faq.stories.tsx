import { expect, fn, userEvent, waitFor } from "storybook/test";

import { Faq } from "@geminexus/reactify/components/marketing/faq/faq";
import preview from "../../.storybook/preview";

const items = [
  { id: "prazo", question: "Qual o prazo de entrega?", answer: "Até 5 dias úteis." },
  { id: "troca", question: "Como peço uma troca?", answer: "Pelo pedido, em até 30 dias." },
  { id: "pagamento", question: "Quais formas de pagamento?", answer: "Cartão, Pix e boleto." },
  { id: "frete", question: "O frete é grátis?", answer: "Em pedidos acima de R$ 200." },
];

const meta = preview.meta({
  title: "Apresentação/Faq",
  component: Faq,
  args: {
    items,
    title: "Perguntas frequentes",
    description: "O que mais perguntam antes do primeiro pedido.",
    layout: "split",
    variant: "plain",
    searchable: false,
    anchors: true,
    onValueChange: fn(),
  },
  argTypes: {
    items: { control: "object", description: "As perguntas, na ordem em que aparecem." },
    title: { control: "text", description: "O título da seção." },
    eyebrow: { control: "text", description: "Rótulo curto acima do título." },
    description: { control: "text", description: "Uma ou duas frases abaixo do título." },
    actions: { control: false, description: "O caminho de quem não achou a resposta." },
    layout: {
      control: "inline-radio",
      options: ["split", "stacked"],
      description: "O título ao lado das perguntas ou em cima delas.",
      table: { defaultValue: { summary: "split" } },
    },
    variant: {
      control: "inline-radio",
      options: ["plain", "outlined", "tonal"],
      description: "O estilo do acordeão.",
      table: { defaultValue: { summary: "plain" } },
    },
    searchable: {
      control: "boolean",
      description: "Um campo de busca acima das perguntas.",
      table: { defaultValue: { summary: "false" } },
    },
    searchLabel: { control: "text", description: "O rótulo do campo de busca." },
    anchors: {
      control: "boolean",
      description: "Cada pergunta com link direto (`#faq-<id>`).",
      table: { defaultValue: { summary: "true" } },
    },
    anchorPrefix: {
      control: "text",
      description: "O começo da âncora de cada pergunta.",
      table: { defaultValue: { summary: "faq-" } },
    },
    structuredData: {
      control: "boolean",
      description: "Escreve os dados estruturados `FAQPage` junto do bloco.",
      table: { defaultValue: { summary: "false" } },
    },
    headingLevel: {
      control: "inline-radio",
      options: [2, 3, 4, 5],
      description: "O nível do título da seção.",
      table: { defaultValue: { summary: "2" } },
    },
    onValueChange: { action: "onValueChange" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "A seção de perguntas frequentes, com link direto por pergunta, busca e dados estruturados.",
      },
    },
  },
});

export const Playground = meta.story({});

export const BuscaEAbrir = meta.story({
  name: "Buscar e abrir",
  args: { searchable: true, layout: "stacked", variant: "outlined" },
  parameters: {
    docs: {
      description: {
        story: "A busca filtra pela pergunta e pela resposta; abrir uma pergunta avisa o app.",
      },
    },
  },
  play: async ({ canvas, args }) => {
    const search = canvas.getByRole("textbox", { name: "Buscar nas perguntas" });
    await userEvent.type(search, "boleto");
    // "boleto" está só na resposta do pagamento.
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: "O frete é grátis?" })).toBeNull(),
    );
    const question = canvas.getByRole("button", { name: "Quais formas de pagamento?" });
    await userEvent.click(question);
    await expect(question).toHaveAttribute("aria-expanded", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("pagamento");
  },
});

export const Celular = meta.story({
  args: { defaultValue: "prazo" },
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: { description: { story: "No contêiner estreito, o título fica em cima das perguntas." } },
  },
});

export const Customizado = meta.story({
  args: {
    layout: "stacked",
    variant: "tonal",
    defaultValue: "prazo",
    classNames: { title: "text-primary", question: "font-semibold" },
  },
  parameters: {
    docs: {
      description: { story: "`classNames` troca o título (`title`) e a pergunta (`question`)." },
    },
  },
});
