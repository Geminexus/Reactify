import { expect, userEvent, within } from "storybook/test";

import { LineChart } from "@geminexus/reactify/components/data/line-chart/line-chart";
import preview from "../../.storybook/preview";

// Pedidos recebidos e entregues por semana.
const weeks = [
  { label: "Sem 1", pedidos: 128, entregas: 119 },
  { label: "Sem 2", pedidos: 142, entregas: 131 },
  { label: "Sem 3", pedidos: 136, entregas: 140 },
  { label: "Sem 4", pedidos: 164, entregas: 149 },
  { label: "Sem 5", pedidos: 158, entregas: 162 },
  { label: "Sem 6", pedidos: 171, entregas: 160 },
];
const series = [
  { key: "pedidos", label: "Pedidos" },
  { key: "entregas", label: "Entregas", color: "success" as const },
];

const meta = preview.meta({
  title: "Dados/LineChart",
  component: LineChart,
  args: {
    label: "Pedidos e entregas por semana",
    items: weeks,
    series,
    type: "line",
    smooth: true,
    dots: false,
    grid: true,
    loading: false,
    showTable: false,
  },
  argTypes: {
    label: { control: "text", description: "O nome do gráfico para o leitor de tela." },
    items: { control: "object", description: "Os itens, um por ponto do eixo." },
    series: { control: "object", description: "As séries: `key`, `label` e `color`." },
    type: {
      control: "inline-radio",
      options: ["line", "area"],
      description: "Linha, ou linha com a área preenchida.",
      table: { defaultValue: { summary: "line" } },
    },
    smooth: {
      control: "boolean",
      description: "Linha arredondada entre os pontos.",
      table: { defaultValue: { summary: "true" } },
    },
    dots: {
      control: "boolean",
      description: "Marca todos os pontos.",
      table: { defaultValue: { summary: "false" } },
    },
    grid: {
      control: "boolean",
      description: "As linhas de grade.",
      table: { defaultValue: { summary: "true" } },
    },
    legend: {
      control: "inline-radio",
      options: ["bottom", "top", false],
      description: "Onde fica a legenda.",
    },
    format: { control: "text", description: "O formato dos valores (os da `Metric`)." },
    tickFormat: { control: "text", description: "O formato das marcas do eixo." },
    height: { control: "number", description: "A altura do desenho, em px." },
    loading: { control: "boolean", description: "Esqueleto no lugar do desenho." },
    showTable: { control: "boolean", description: "A tabela de dados à vista." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Gráfico de linha do painel, em linha ou área, com dica, legenda e tabela de dados.",
      },
    },
  },
  render: (args) => (
    <div className="w-full max-w-2xl">
      <LineChart {...args} />
    </div>
  ),
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    // Uma parada de Tab: as setas percorrem as semanas.
    const plot = canvas.getByRole("img", { name: /Pedidos e entregas por semana/ });
    plot.focus();
    await userEvent.keyboard("{End}");
    await expect(plot).toHaveFocus();
    // A tabela equivalente traz cada semana com as duas séries.
    const table = canvas.getByRole("table", { name: "Pedidos e entregas por semana" });
    await expect(within(table).getByRole("row", { name: /Sem 6/ })).toHaveTextContent("171");
  },
});

export const Estados = meta.story({
  parameters: {
    docs: {
      description: { story: "Área, valor ausente com pontos, carregando e vazio." },
    },
  },
  render: () => (
    <div className="grid w-full max-w-3xl grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] gap-8">
      <LineChart
        label="Pedidos e entregas em área"
        type="area"
        items={weeks}
        series={series}
        height={200}
      />
      <LineChart
        label="Estoque contado por dia"
        dots
        smooth={false}
        height={200}
        items={[
          { label: "Seg", value: 312 },
          { label: "Ter", value: 287 },
          { label: "Qua", value: null },
          { label: "Qui", value: 198 },
          { label: "Sex", value: 174 },
        ]}
      />
      <LineChart label="Pedidos carregando" items={[]} loading height={200} />
      <LineChart
        label="Pedidos sem dados"
        items={[]}
        height={200}
        empty="Nenhum pedido neste período."
      />
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: { story: "`classNames` na linha e no ponto, com uma cor CSS livre." },
    },
  },
  render: () => (
    <div className="w-full max-w-xl">
      <LineChart
        label="Clientes novos por semana"
        items={weeks}
        getItemValue={(week) => week.pedidos}
        dots
        color="oklch(0.62 0.19 300)"
        classNames={{ line: "[stroke-width:3]", dot: "[stroke-width:3]" }}
      />
    </div>
  ),
});
