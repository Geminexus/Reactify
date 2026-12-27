import { LineChart, lineChartParts, type LineChartProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import dados from "../../../examples/line-chart/dados.ts?raw";
import diasSemContagem from "../../../examples/line-chart/dias-sem-contagem.example.tsx?raw";
import estados from "../../../examples/line-chart/estados.example.tsx?raw";
import noPainel from "../../../examples/line-chart/no-painel.example.tsx?raw";
import pedidosPorSemana from "../../../examples/line-chart/pedidos-por-semana.example.tsx?raw";
import receitaEDespesa from "../../../examples/line-chart/receita-e-despesa.example.tsx?raw";

const weeks = [
  { label: "Sem 1", pedidos: 128, entregas: 119 },
  { label: "Sem 2", pedidos: 142, entregas: 131 },
  { label: "Sem 3", pedidos: 136, entregas: 140 },
  { label: "Sem 4", pedidos: 164, entregas: 149 },
  { label: "Sem 5", pedidos: 158, entregas: 162 },
  { label: "Sem 6", pedidos: 171, entregas: 160 },
  { label: "Sem 7", pedidos: 189, entregas: 174 },
  { label: "Sem 8", pedidos: 182, entregas: 185 },
];
const series = [
  { key: "pedidos", label: "Pedidos" },
  { key: "entregas", label: "Entregas", color: "success" as const },
];

// O Uso desenha os pedidos e as entregas por semana numa largura de cartão.
function PedidosEEntregas(
  props: Omit<LineChartProps<(typeof weeks)[number]>, "label" | "items" | "series">,
) {
  return (
    <div className="w-full max-w-xl">
      <LineChart {...props} label="Pedidos e entregas por semana" items={weeks} series={series} />
    </div>
  );
}

export default defineComponentDoc({
  name: "LineChart",
  slug: "line-chart",
  category: "dados",
  summary:
    "Gráfico de linha para o painel: a evolução de um ou mais números no tempo, em linha ou área, com eixo formatado, legenda, dica e a tabela de dados para o leitor de tela.",
  thumbnail: (
    <div className="w-80 rounded-lg border border-border bg-card p-4">
      <LineChart
        label="Pedidos por semana"
        type="area"
        height={140}
        items={weeks}
        getItemValue={(week) => week.pedidos}
        animate={false}
      />
    </div>
  ),
  thumbnailScale: 0.8,
  usage: {
    component: PedidosEEntregas,
    codeProps: {
      label: '"Pedidos e entregas por semana"',
      items: "weeks",
      series: "series",
    },
    controls: [
      { prop: "type", kind: "segment", options: ["line", "area"] },
      { prop: "smooth", kind: "switch", initial: true },
      { prop: "dots", kind: "switch" },
      { prop: "grid", kind: "switch", initial: true },
      { prop: "legend", kind: "segment", options: ["bottom", "top"] },
    ],
  },
  api: ["LineChart"],
  anatomy: {
    parts: lineChartParts,
    labels: {
      plot: "Área do desenho",
      grid: "Linha de grade",
      axis: "Linha de base",
      axisLabel: "Texto do eixo",
      line: "Linha",
      area: "Área",
      dot: "Ponto",
      legend: "Legenda",
      legendItem: "Item da legenda",
      tooltip: "Dica",
      table: "Tabela de dados",
      empty: "Vazio",
    },
    render: (classNames) => (
      <div className="w-full @container">
        <LineChart
          label="Pedidos e entregas por semana"
          type="area"
          dots
          height={180}
          items={weeks.slice(0, 5)}
          series={series}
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
        text: "O mínimo é `label` e `items`: cada item traz o `label` do ponto no eixo e o `value`. Com o dado do app, `getItemLabel` e `getItemValue` dizem de onde saem. Sem `min`, o eixo começa perto do menor valor, o que mostra melhor a variação; passe `min={0}` quando a distância até o zero importa. Os rótulos do eixo que não cabem somem de n em n, em vez de se sobrepor.",
        example: exampleRef("line-chart-pedidos-por-semana", {
          "pedidos-por-semana.tsx": pedidosPorSemana,
          "dados.ts": dados,
        }),
      },
      {
        title: "Área e várias séries",
        text: '`type="area"` preenche da linha até a base e faz o eixo partir do zero: dá peso ao volume. `series` lista as séries (a `key` é o campo do item com o valor), cada uma com a cor de um tom do kit ou uma cor CSS; sem `color`, vale a paleta do kit. `format` vale na dica e na tabela e `tickFormat`, no eixo. A legenda mostra e esconde cada série no clique.',
        example: exampleRef("line-chart-receita-e-despesa", {
          "receita-e-despesa.tsx": receitaEDespesa,
          "dados.ts": dados,
        }),
      },
      {
        title: "Valor ausente, pontos e linha reta",
        text: "O item sem valor (`null`) abre um buraco: a linha não liga os dois vizinhos por cima de um dado que não existe, e a tabela diz “Sem valor”. `dots` marca cada ponto (sem ela, só o ativo aparece), e `smooth={false}` troca a curva por retas, para não sugerir valor entre duas medidas.",
        example: exampleRef("line-chart-dias-sem-contagem", {
          "dias-sem-contagem.tsx": diasSemContagem,
          "dados.ts": dados,
        }),
      },
      {
        title: "Carregando, vazio e a tabela",
        text: "`loading` troca o desenho por um esqueleto da mesma altura, numa região que anuncia o carregamento. Sem itens (ou sem nenhum valor), aparece o `empty`. A tabela de dados existe sempre para o leitor de tela; `showTable` a põe à vista.",
        example: exampleRef("line-chart-estados", { "estados.tsx": estados, "dados.ts": dados }),
      },
    ],
    examples: [
      {
        title: "No painel, ao lado da métrica",
        text: "Dentro de um `Card`, com a `Metric` da semana ao lado. O gráfico segue a largura do cartão: abaixo de `md` (768px), os dois cartões empilham e parte dos rótulos do eixo some para os outros caberem.",
        example: exampleRef(
          "line-chart-no-painel",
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
        action: "Vai ao próximo ponto; a dica aparece e os valores são anunciados.",
      },
      { keys: ["←", "↑"], action: "Volta ao ponto anterior." },
      { keys: ["Home", "End"], action: "Vai ao primeiro e ao último ponto." },
      { keys: ["Enter", "Espaço"], action: "Ativa o ponto (`onItemClick` ou `itemHref`)." },
      { keys: ["Esc"], action: "Tira a dica." },
    ],
    notes: [
      "A raiz é um grupo com o nome do `label`; a área do desenho é uma imagem com o mesmo nome e a instrução das setas.",
      "A tabela de dados traz cada ponto e o valor de cada série, formatados: é o equivalente do gráfico para o leitor de tela. `showTable` a mostra para todos.",
      "A cor nunca é o único sinal: a legenda nomeia cada série, a escondida fica riscada e a dica repete o nome ao lado do valor.",
      "No movimento reduzido, a linha já nasce desenhada.",
    ],
  },
  related: ["BarChart", "DonutChart", "Sparkline", "Metric"],
  whenToUse:
    "Use para mostrar como um número evolui no tempo: pedidos por semana, receita por mês, estoque por dia.\n\n- Para comparar categorias sem ordem no tempo, use o **BarChart**.\n- Para a participação num total, use o **DonutChart**.\n- Para só o rumo, sem eixos, use o **Sparkline**.\n- Não é uma biblioteca de gráficos: zoom, seleção de intervalo, dois eixos de valor e escala logarítmica ficam de fora.",
});
