import { BarChart, barChartParts, type BarChartProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import dados from "../../../examples/bar-chart/dados.ts?raw";
import estados from "../../../examples/bar-chart/estados.example.tsx?raw";
import maisVendidos from "../../../examples/bar-chart/mais-vendidos.example.tsx?raw";
import noPainel from "../../../examples/bar-chart/no-painel.example.tsx?raw";
import pedidosPorStatus from "../../../examples/bar-chart/pedidos-por-status.example.tsx?raw";
import receitaEDespesa from "../../../examples/bar-chart/receita-e-despesa.example.tsx?raw";
import receitaPorMes from "../../../examples/bar-chart/receita-por-mes.example.tsx?raw";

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

// O Uso desenha a receita e a despesa do semestre numa largura de cartão.
function ReceitaEDespesa(
  props: Omit<BarChartProps<(typeof semester)[number]>, "label" | "items" | "series">,
) {
  return (
    <div className="w-full max-w-xl">
      <BarChart
        {...props}
        label="Receita e despesa por mês"
        items={semester}
        series={series}
        format="currency"
        tickFormat="compact"
      />
    </div>
  );
}

export default defineComponentDoc({
  name: "BarChart",
  slug: "bar-chart",
  category: "dados",
  summary:
    "Gráfico de barras para o painel: em pé ou deitadas, lado a lado ou empilhadas, com eixo formatado, legenda, dica e a tabela de dados para o leitor de tela.",
  thumbnail: (
    <div className="w-80 rounded-lg border border-border bg-card p-4">
      <BarChart
        label="Receita por mês"
        height={140}
        items={semester}
        getItemValue={(month) => month.receita}
        tickFormat="compact"
        animate={false}
      />
    </div>
  ),
  thumbnailScale: 0.8,
  usage: {
    component: ReceitaEDespesa,
    codeProps: {
      label: '"Receita e despesa por mês"',
      items: "semester",
      series: "series",
      format: '"currency"',
      tickFormat: '"compact"',
    },
    controls: [
      { prop: "direction", kind: "segment", options: ["vertical", "horizontal"] },
      { prop: "stacked", kind: "switch" },
      { prop: "valueLabels", kind: "switch" },
      { prop: "grid", kind: "switch", initial: true },
      { prop: "legend", kind: "segment", options: ["bottom", "top"] },
    ],
  },
  api: ["BarChart"],
  anatomy: {
    parts: barChartParts,
    labels: {
      plot: "Área do desenho",
      grid: "Linha de grade",
      axis: "Linha de base",
      axisLabel: "Texto do eixo",
      bar: "Barra",
      valueLabel: "Valor na barra",
      legend: "Legenda",
      legendItem: "Item da legenda",
      tooltip: "Dica",
      table: "Tabela de dados",
      empty: "Vazio",
    },
    render: (classNames) => (
      <div className="w-full @container">
        <BarChart
          label="Pedidos por mês"
          height={180}
          items={semester.slice(0, 4)}
          series={[
            { key: "receita", label: "Loja" },
            { key: "despesa", label: "Site", color: "success" },
          ]}
          tickFormat="compact"
          valueLabels
          stacked
          animate={false}
          classNames={classNames}
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Uma série",
        text: "O mínimo é `label` e `items`: cada item traz o `label` da categoria e o `value`. Com o dado do app, `getItemLabel` e `getItemValue` dizem de onde saem (aqui, a receita de cada mês). `format` vale na dica e na tabela, com os mesmos formatos da `Metric`, no `locale` e na `currency` do `KitProvider`; `tickFormat` troca o do eixo, e `compact` abrevia “40 mil”. A largura é a do contêiner e a altura vem de `height` (padrão 240 px).",
        example: exampleRef("bar-chart-receita-por-mes", {
          "receita-por-mes.tsx": receitaPorMes,
          "dados.ts": dados,
        }),
      },
      {
        title: "Várias séries e a legenda",
        text: '`series` lista as séries: a `key` é o campo do item com o valor (ou passe `getValue`), o `label` vai à legenda, à dica e à tabela, e `color` é um tom do kit ou uma cor CSS. Sem `color`, cada série pega a próxima cor da paleta do kit, que passa contraste nos dois temas. Use o tom pelo significado (despesa em `warning`), não para enfeitar. Clicar num item da legenda esconde a série e o eixo se ajusta; a última à vista não some. `legend` é `"bottom"`, `"top"` ou `false`.',
        example: exampleRef("bar-chart-receita-e-despesa", {
          "receita-e-despesa.tsx": receitaEDespesa,
          "dados.ts": dados,
        }),
      },
      {
        title: "Empilhadas",
        text: "`stacked` soma as séries numa barra por categoria: a altura é o total e cada cor, a parte. Serve quando o total importa tanto quanto a divisão (pedidos do mês por estado). `valueLabels` escreve o valor na barra; no empilhado, o total. Em pé, o valor que não cabe na largura da barra não aparece.",
        example: exampleRef("bar-chart-pedidos-por-status", {
          "pedidos-por-status.tsx": pedidosPorStatus,
          "dados.ts": dados,
        }),
      },
      {
        title: "Deitadas, para ranking",
        text: '`direction="horizontal"` deita as barras: o nome da categoria fica ao lado, sem cortar nem inclinar, e a altura cresce com a quantidade de itens (36 px cada, ou a `height` dada). É a forma do ranking e de toda lista com rótulo longo. `onItemClick` recebe o item ao clicar numa categoria ou com Enter nela; `itemHref` a torna um link do `KitProvider`.',
        example: exampleRef("bar-chart-mais-vendidos", {
          "mais-vendidos.tsx": maisVendidos,
          "dados.ts": dados,
        }),
      },
      {
        title: "Carregando, vazio e a tabela",
        text: "`loading` troca o desenho por um esqueleto da mesma altura, numa região que anuncia o carregamento. Sem itens (ou sem nenhum valor), aparece o `empty`, com o texto do kit por padrão. A tabela de dados existe sempre para o leitor de tela; `showTable` a põe à vista, embaixo do gráfico.",
        example: exampleRef("bar-chart-estados", { "estados.tsx": estados, "dados.ts": dados }),
      },
    ],
    examples: [
      {
        title: "No painel, ao lado da métrica",
        text: "Dentro de um `Card`, com a `Metric` do total ao lado. O gráfico segue a largura do cartão: abaixo de `md` (768px), os dois cartões empilham e os rótulos do eixo que não cabem somem de dois em dois, em vez de se sobrepor.",
        example: exampleRef(
          "bar-chart-no-painel",
          { "no-painel.tsx": noPainel, "dados.ts": dados },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Chega à área do desenho (uma parada só) e aos itens da legenda." },
      {
        keys: ["→", "↓"],
        action: "Vai à próxima categoria; a dica aparece e o valor é anunciado.",
      },
      { keys: ["←", "↑"], action: "Volta à categoria anterior." },
      { keys: ["Home", "End"], action: "Vai à primeira e à última categoria." },
      { keys: ["Enter", "Espaço"], action: "Ativa a categoria (`onItemClick` ou `itemHref`)." },
      { keys: ["Esc"], action: "Tira a dica." },
    ],
    notes: [
      "A raiz é um grupo com o nome do `label`; a área do desenho é uma imagem com o mesmo nome e a instrução das setas.",
      "A tabela de dados traz cada categoria e o valor de cada série, formatados: é o equivalente do gráfico para o leitor de tela. `showTable` a mostra para todos.",
      "A cor nunca é o único sinal: a legenda nomeia cada série, a série escondida fica riscada, com a amostra de cor vazada, e a dica repete o nome ao lado do valor.",
      "Os itens da legenda são botões com `aria-pressed`.",
      "No movimento reduzido, as barras já nascem desenhadas.",
    ],
  },
  related: ["LineChart", "DonutChart", "Sparkline", "Metric"],
  whenToUse:
    "Use para comparar valores entre categorias: receita por mês, pedidos por estado, os produtos mais vendidos.\n\n- Para a evolução de um número no tempo, com muitos pontos, use o **LineChart**.\n- Para a participação de poucas partes num total, use o **DonutChart**.\n- Para só o rumo, sem eixos, use o **Sparkline** (ou a **Metric** com `sparkline`).\n- Não é uma biblioteca de gráficos: zoom, seleção de intervalo, dois eixos de valor e escala logarítmica ficam de fora.",
});
