import { expect, fn, userEvent, within } from "storybook/test";

import { BarChart } from "@geminexus/reactify/components/data/bar-chart/bar-chart";
import preview from "../../.storybook/preview";

// Receita e despesa da loja no semestre.
const semester = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
];
const series = [
  { key: "receita", label: "Receita" },
  { key: "despesa", label: "Despesa", color: "warning" as const },
];
const products = [
  { label: "Café torrado e moído, 500 g", value: 1_284 },
  { label: "Arroz tipo 1, 5 kg", value: 962 },
  { label: "Feijão carioca, 1 kg", value: 871 },
];

const meta = preview.meta({
  title: "Dados/BarChart",
  component: BarChart,
  args: {
    label: "Receita e despesa por mês",
    items: semester,
    series,
    format: "currency",
    tickFormat: "compact",
    direction: "vertical",
    stacked: false,
    valueLabels: false,
    grid: true,
    loading: false,
    showTable: false,
    onItemClick: fn(),
  },
  argTypes: {
    label: { control: "text", description: "O nome do gráfico para o leitor de tela." },
    items: { control: "object", description: "Os itens, um por categoria." },
    series: { control: "object", description: "As séries: `key`, `label` e `color`." },
    direction: {
      control: "inline-radio",
      options: ["vertical", "horizontal"],
      description: "Barras em pé ou deitadas.",
      table: { defaultValue: { summary: "vertical" } },
    },
    stacked: {
      control: "boolean",
      description: "Empilha as séries numa barra por categoria.",
      table: { defaultValue: { summary: "false" } },
    },
    valueLabels: {
      control: "boolean",
      description: "Escreve o valor na ponta da barra.",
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
    onItemClick: { description: "Chamado ao clicar ou dar Enter numa categoria." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Gráfico de barras do painel, em pé ou deitado, lado a lado ou empilhado, com dica, legenda e tabela de dados.",
      },
    },
  },
  render: (args) => (
    <div className="w-full max-w-2xl">
      <BarChart {...args} />
    </div>
  ),
});

export const Playground = meta.story({
  play: async ({ canvas, args }) => {
    // Uma parada de Tab: as setas percorrem os meses e Enter ativa o mês.
    const plot = canvas.getByRole("img", { name: /Receita e despesa por mês/ });
    plot.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await userEvent.keyboard("{Enter}");
    await expect(args.onItemClick).toHaveBeenCalledWith(semester[1]);
    // A tabela equivalente existe para o leitor de tela.
    const table = canvas.getByRole("table", { name: "Receita e despesa por mês" });
    await expect(within(table).getByRole("row", { name: /Fev/ })).toBeInTheDocument();
    // A legenda esconde a série.
    await userEvent.click(canvas.getByRole("button", { name: "Despesa" }));
    await expect(canvas.getByRole("button", { name: "Despesa" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  },
});

export const Estados = meta.story({
  parameters: {
    docs: {
      description: { story: "Empilhado com o total, deitado para ranking, carregando e vazio." },
    },
  },
  render: () => (
    <div className="grid w-full max-w-3xl grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] gap-8">
      <BarChart
        label="Receita e despesa empilhadas"
        items={semester}
        series={series}
        stacked
        valueLabels
        tickFormat="compact"
        height={200}
      />
      <BarChart
        label="Produtos mais vendidos"
        direction="horizontal"
        items={products}
        valueLabels
        grid={false}
      />
      <BarChart label="Receita carregando" items={[]} loading height={200} />
      <BarChart
        label="Receita sem dados"
        items={[]}
        height={200}
        empty="Nenhuma venda neste período."
      />
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: { story: "`classNames` na barra e no texto do eixo, com uma cor CSS livre." },
    },
  },
  render: () => (
    <div className="w-full max-w-xl">
      <BarChart
        label="Clientes novos por mês"
        items={semester}
        getItemValue={(month) => Math.round(month.receita / 900)}
        color="oklch(0.62 0.19 300)"
        classNames={{ bar: "opacity-80", axisLabel: "font-medium", plot: "rounded-lg" }}
      />
    </div>
  ),
});
