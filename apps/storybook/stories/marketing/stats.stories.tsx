import { expect } from "storybook/test";

import { Stats } from "@geminexus/reactify/components/marketing/stats/stats";
import preview from "../../.storybook/preview";

const items = [
  { id: "pedidos", value: 12480, label: "pedidos entregues", suffix: "+" },
  { id: "prazo", value: 0.984, format: "percent" as const, label: "entregas no prazo" },
  {
    id: "avaliacao",
    value: 4.9,
    format: "decimal" as const,
    fractionDigits: 1,
    label: "de avaliação",
    suffix: "/5",
  },
  { id: "lojas", value: 320, label: "lojas na plataforma" },
];

const meta = preview.meta({
  title: "Apresentação/Stats",
  component: Stats,
  args: {
    items,
    label: "Números da plataforma",
    variant: "plain",
    align: "center",
    size: "md",
    dividers: true,
    animate: true,
  },
  argTypes: {
    items: { control: "object", description: "Os números, na ordem em que aparecem." },
    label: { control: "text", description: "O nome da lista para o leitor de tela." },
    columns: {
      control: "inline-radio",
      options: [2, 3, 4],
      description: "Quantos números ficam lado a lado no contêiner largo.",
    },
    variant: {
      control: "inline-radio",
      options: ["plain", "tonal", "outlined"],
      description: "A superfície da faixa.",
      table: { defaultValue: { summary: "plain" } },
    },
    align: {
      control: "inline-radio",
      options: ["center", "start"],
      description: "Cada número centrado ou encostado no começo.",
      table: { defaultValue: { summary: "center" } },
    },
    size: {
      control: "inline-radio",
      options: ["md", "lg"],
      description: "O tamanho do número.",
      table: { defaultValue: { summary: "md" } },
    },
    dividers: {
      control: "boolean",
      description: "O fio entre os números.",
      table: { defaultValue: { summary: "true" } },
    },
    animate: {
      control: "boolean",
      description: "`false` mostra os valores prontos.",
      table: { defaultValue: { summary: "true" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "A faixa de números de uma página de apresentação, que contam ao entrar na tela.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    // Lista de pares: o rótulo e o valor final, que a contagem alcança.
    const list = canvas.getByLabelText("Números da plataforma");
    await expect(list.querySelectorAll("dt")).toHaveLength(4);
    await expect(await canvas.findByText("12.480")).toBeVisible();
  },
});

export const Variantes = meta.story({
  parameters: {
    docs: { description: { story: "As três superfícies, sem contar." } },
  },
  render: (args) => (
    <div className="flex flex-col gap-6">
      <Stats {...args} animate={false} variant="plain" label="Sem fundo" />
      <Stats {...args} animate={false} variant="tonal" label="Fundo suave" />
      <Stats {...args} animate={false} variant="outlined" align="start" label="Moldura" />
    </div>
  ),
});

export const Celular = meta.story({
  args: { animate: false },
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: { description: { story: "No contêiner estreito, os números empilham." } },
  },
});

export const Customizado = meta.story({
  args: {
    animate: false,
    classNames: { value: "text-primary", label: "text-muted-foreground" },
  },
  parameters: {
    docs: {
      description: { story: "`classNames` troca o número (`value`) e o rótulo (`label`)." },
    },
  },
});
