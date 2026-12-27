import { expect, fn, userEvent, within } from "storybook/test";

import { DonutChart } from "@geminexus/reactify/components/data/donut-chart/donut-chart";
import preview from "../../.storybook/preview";

// Vendas do mês por categoria de produto.
const categories = [
  { label: "Cafés", value: 21_480 },
  { label: "Mercearia", value: 14_260 },
  { label: "Laticínios", value: 8_920 },
  { label: "Limpeza", value: 4_870 },
];

const meta = preview.meta({
  title: "Dados/DonutChart",
  component: DonutChart,
  args: {
    label: "Vendas do mês por categoria",
    items: categories,
    format: "currency",
    type: "donut",
    size: 180,
    legend: "end",
    legendValues: "percent",
    loading: false,
    showTable: false,
    onItemClick: fn(),
  },
  argTypes: {
    label: { control: "text", description: "O nome do gráfico para o leitor de tela." },
    items: { control: "object", description: "As fatias: `label`, `value` e `color`." },
    type: {
      control: "inline-radio",
      options: ["donut", "pie"],
      description: "Rosca ou pizza.",
      table: { defaultValue: { summary: "donut" } },
    },
    size: {
      control: "number",
      description: "O diâmetro, em px.",
      table: { defaultValue: { summary: "180" } },
    },
    thickness: { control: "number", description: "A espessura do anel, em px." },
    legend: {
      control: "inline-radio",
      options: ["end", "bottom", false],
      description: "Onde fica a legenda.",
      table: { defaultValue: { summary: "end" } },
    },
    legendValues: {
      control: "inline-radio",
      options: ["percent", "value", false],
      description: "O que vai ao lado de cada nome.",
      table: { defaultValue: { summary: "percent" } },
    },
    format: { control: "text", description: "O formato dos valores (os da `Metric`)." },
    centerLabel: { control: "text", description: "O texto do miolo." },
    loading: { control: "boolean", description: "Esqueleto no lugar do desenho." },
    showTable: { control: "boolean", description: "A tabela de dados à vista." },
    onItemClick: { description: "Chamado ao clicar ou dar Enter numa fatia." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Gráfico de rosca ou de pizza do painel, com o total no miolo, legenda com a participação e tabela de dados.",
      },
    },
  },
  render: (args) => (
    <div className="w-full max-w-md">
      <DonutChart {...args} />
    </div>
  ),
});

export const Playground = meta.story({
  play: async ({ canvas, args }) => {
    // Uma parada de Tab: as setas percorrem as fatias e Enter ativa a fatia.
    const plot = canvas.getByRole("img", { name: /Vendas do mês por categoria/ });
    plot.focus();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect(args.onItemClick).toHaveBeenCalledWith(categories[0]);
    // A tabela equivalente traz o total no rodapé.
    const table = canvas.getByRole("table", { name: "Vendas do mês por categoria" });
    await expect(within(table).getByRole("row", { name: /Total/ })).toBeInTheDocument();
  },
});

export const Estados = meta.story({
  parameters: {
    docs: {
      description: { story: "Pizza, legenda embaixo com o valor, carregando e vazio." },
    },
  },
  render: () => (
    <div className="grid w-full max-w-3xl grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] gap-8">
      <DonutChart label="Vendas em pizza" type="pie" items={categories} size={160} />
      <DonutChart
        label="Vendas com a legenda embaixo"
        items={categories}
        legend="bottom"
        legendValues="value"
        format="compact"
        size={160}
      />
      <DonutChart label="Vendas carregando" items={[]} loading size={160} />
      <DonutChart label="Vendas sem dados" items={[]} size={160} empty="Nenhuma venda neste mês." />
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: { story: "`classNames` no número e no texto do miolo, com o anel mais grosso." },
    },
  },
  render: () => (
    <div className="w-full max-w-md">
      <DonutChart
        label="Pedidos por canal"
        thickness={40}
        size={200}
        centerLabel="Pedidos"
        items={[
          { label: "Loja", value: 412, color: "primary" },
          { label: "Site", value: 286, color: "progress" },
          { label: "WhatsApp", value: 148, color: "success" },
        ]}
        classNames={{ centerValue: "text-heading", centerLabel: "uppercase", slice: "opacity-90" }}
      />
    </div>
  ),
});
