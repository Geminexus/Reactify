import { expect } from "storybook/test";

import { Metric } from "@geminexus/reactify/components/data/metric/metric";
import { Sparkline } from "@geminexus/reactify/components/data/sparkline/sparkline";
import preview from "../../.storybook/preview";

// Pedidos por dia, nas duas últimas semanas.
const orders = [18, 22, 19, 27, 24, 31, 29, 26, 34, 38, 33, 41, 39, 46];
const returns = [9, 8, 9, 7, 8, 6, 6, 7, 5, 4, 5, 3, 4, 2];

const meta = preview.meta({
  title: "Dados/Sparkline",
  component: Sparkline,
  args: { data: orders, label: "Pedidos nos últimos 14 dias", type: "line", height: 32 },
  argTypes: {
    data: { control: "object", description: "A série, do mais antigo ao mais novo." },
    label: { control: "text", description: "O nome lido; sem ele, o gráfico é decorativo." },
    type: {
      control: "inline-radio",
      options: ["line", "area", "bar"],
      description: "Linha, área ou barras.",
      table: { defaultValue: { summary: "line" } },
    },
    color: {
      control: "inline-radio",
      options: ["primary", "success", "warning", "danger", "neutral"],
      description: "Um tom do kit ou uma cor CSS.",
      table: { defaultValue: { summary: "primary" } },
    },
    smooth: {
      control: "boolean",
      description: "Linha arredondada entre os pontos.",
      table: { defaultValue: { summary: "true" } },
    },
    height: {
      control: "number",
      description: "Altura em px; a largura é a do contêiner.",
      table: { defaultValue: { summary: "32" } },
    },
    min: { control: "number", description: "Piso do eixo." },
    max: { control: "number", description: "Teto do eixo." },
    showLast: {
      control: "boolean",
      description: "Disco no último ponto.",
      table: { defaultValue: { summary: "false" } },
    },
    format: { control: "text", description: "Formato dos números no resumo lido." },
    animate: {
      control: "boolean",
      description: "A linha se desenha ao aparecer.",
      table: { defaultValue: { summary: "true" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: "Gráfico pequeno de tendência, sem eixos, em linha, área ou barras.",
      },
    },
  },
  render: (args) => (
    <div className="w-48">
      <Sparkline {...args} />
    </div>
  ),
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    // O leitor de tela ouve o nome e o resumo da série.
    await expect(
      canvas.getByRole("img", { name: "Pedidos nos últimos 14 dias: 18 → 46 (18–46)" }),
    ).toBeVisible();
  },
});

export const Variantes = meta.story({
  parameters: { docs: { description: { story: "Os três desenhos, com e sem o último ponto." } } },
  render: () => (
    <div className="grid w-full max-w-2xl grid-cols-3 gap-6">
      {(["line", "area", "bar"] as const).map((type) => (
        <div key={type} className="flex flex-col gap-2">
          <span className="text-meta text-muted-foreground">{type}</span>
          <Sparkline data={orders} type={type} label={`Pedidos (${type})`} showLast />
          <Sparkline data={returns} type={type} color="danger" label={`Devoluções (${type})`} />
        </div>
      ))}
    </div>
  ),
});

export const NaMetrica = meta.story({
  name: "Na métrica",
  parameters: {
    docs: {
      description: {
        story: "A `Metric` desenha a série com `sparkline`, na cor da variação.",
      },
    },
  },
  render: () => (
    <div className="grid w-full max-w-2xl grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-4">
      <Metric
        className="rounded-lg border border-border bg-card p-4"
        size="lg"
        label="Pedidos"
        value={46}
        delta={{ value: 0.18, format: "percent", label: "vs. semana anterior", goodWhen: "up" }}
        sparkline={orders}
      />
      <Metric
        className="rounded-lg border border-border bg-card p-4"
        size="lg"
        label="Devoluções"
        value={2}
        delta={{ value: -3, label: "vs. semana anterior", goodWhen: "down" }}
        sparkline={returns}
      />
      <Metric
        className="rounded-lg border border-border bg-card p-4"
        size="lg"
        label="Ticket médio"
        value={182.4}
        format="currency"
        sparkline={[170, 176, 171, 180, 178, 184, 182]}
      />
    </div>
  ),
});

export const SerieCurtaOuVazia = meta.story({
  name: "Série curta ou vazia",
  parameters: {
    docs: { description: { story: "Com menos de dois valores, a linha não desenha nada." } },
  },
  render: () => (
    <div className="flex w-48 flex-col gap-4">
      <Sparkline data={[]} label="Sem pedidos" />
      <Sparkline data={[5, 5, 5, 5]} label="Estoque parado" />
      <Sparkline data={[4]} type="bar" label="Um dia de vendas" />
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` na linha e no disco, e uma cor CSS livre." } },
  },
  render: () => (
    <div className="w-64">
      <Sparkline
        data={orders}
        type="area"
        height={56}
        color="oklch(0.62 0.19 300)"
        showLast
        label="Clientes novos"
        classNames={{ line: "[stroke-width:3]", dot: "size-3" }}
      />
    </div>
  ),
});
