import { DonutChart, donutChartParts, type DonutChartProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import canais from "../../../examples/donut-chart/canais.example.tsx?raw";
import dados from "../../../examples/donut-chart/dados.ts?raw";
import estados from "../../../examples/donut-chart/estados.example.tsx?raw";
import noPainel from "../../../examples/donut-chart/no-painel.example.tsx?raw";
import pizza from "../../../examples/donut-chart/pizza.example.tsx?raw";
import vendasPorCategoria from "../../../examples/donut-chart/vendas-por-categoria.example.tsx?raw";

const salesByCategory = [
  { label: "Cafés", value: 21_480 },
  { label: "Mercearia", value: 14_260 },
  { label: "Laticínios", value: 8_920 },
  { label: "Limpeza", value: 4_870 },
  { label: "Outros", value: 2_170 },
];

// O Uso desenha as vendas do mês por categoria numa largura de cartão.
function VendasPorCategoria(props: Omit<DonutChartProps, "label" | "items">) {
  return (
    <div className="w-full max-w-md">
      <DonutChart
        {...props}
        label="Vendas do mês por categoria"
        items={salesByCategory}
        format="currency"
      />
    </div>
  );
}

export default defineComponentDoc({
  name: "DonutChart",
  slug: "donut-chart",
  category: "dados",
  summary:
    "Gráfico de rosca (ou de pizza) para o painel: a participação de cada parte num total, com o total no miolo, legenda com a porcentagem, dica e a tabela de dados para o leitor de tela.",
  thumbnail: (
    <div className="w-80 rounded-lg border border-border bg-card p-4">
      <DonutChart
        label="Vendas por categoria"
        size={120}
        items={salesByCategory}
        format="compact"
        animate={false}
      />
    </div>
  ),
  thumbnailScale: 0.8,
  usage: {
    component: VendasPorCategoria,
    codeProps: {
      label: '"Vendas do mês por categoria"',
      items: "salesByCategory",
      format: '"currency"',
    },
    controls: [
      { prop: "type", kind: "segment", options: ["donut", "pie"] },
      { prop: "legend", kind: "segment", options: ["end", "bottom"] },
      { prop: "legendValues", kind: "segment", options: ["percent", "value"] },
    ],
  },
  api: ["DonutChart"],
  anatomy: {
    parts: donutChartParts,
    labels: {
      plot: "Área do desenho",
      slice: "Fatia",
      center: "Miolo",
      centerValue: "Número do miolo",
      centerLabel: "Texto do miolo",
      legend: "Legenda",
      legendItem: "Item da legenda",
      tooltip: "Dica",
      table: "Tabela de dados",
      empty: "Vazio",
    },
    render: (classNames) => (
      <div className="w-full @container">
        <DonutChart
          label="Vendas do mês por categoria"
          size={150}
          items={salesByCategory.slice(0, 3)}
          format="compact"
          animate={false}
          classNames={classNames}
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Partes de um total",
        text: "O mínimo é `label` e `items`: cada item traz o `label` da fatia e o `value` (com o dado do app, `getItemLabel` e `getItemValue`). As fatias saem do topo, no sentido horário, na ordem dada: ordene do maior para o menor. O miolo mostra a soma, no `format` pedido, com “Total” embaixo; `centerValue` e `centerLabel` trocam os dois (ou tiram, com `null`). Valor zero, negativo ou ausente não vira fatia.",
        example: exampleRef("donut-chart-vendas-por-categoria", {
          "vendas-por-categoria.tsx": vendasPorCategoria,
          "dados.ts": dados,
        }),
      },
      {
        title: "Legenda, cores e clique",
        text: '`legend` é `"end"` (ao lado; desce sozinha quando falta largura), `"bottom"` ou `false`. `legendValues` escolhe o que vai ao lado de cada nome: a participação (`"percent"`, o padrão), o valor (`"value"`) ou nada. A cor de cada fatia vem do `color` do item ou de `getItemColor`; sem eles, da paleta do kit. Passar o ponteiro num item da legenda destaca a fatia. `onItemClick` recebe o item ao clicar numa fatia ou com Enter nela; `itemHref` a torna um link.',
        example: exampleRef("donut-chart-canais", { "canais.tsx": canais, "dados.ts": dados }),
      },
      {
        title: "Pizza e tamanho",
        text: '`type="pie"` fecha o miolo. `size` é o diâmetro em px (padrão 180) e `thickness`, a espessura do anel da rosca (padrão 15% do diâmetro).',
        example: exampleRef("donut-chart-pizza", { "pizza.tsx": pizza, "dados.ts": dados }),
      },
      {
        title: "Carregando, vazio e a tabela",
        text: "`loading` troca o desenho por um esqueleto, numa região que anuncia o carregamento. Sem itens (ou sem valor acima de zero), aparece o `empty`. A tabela de dados, com o valor, a participação e o total, existe sempre para o leitor de tela; `showTable` a põe à vista.",
        example: exampleRef("donut-chart-estados", { "estados.tsx": estados, "dados.ts": dados }),
      },
    ],
    examples: [
      {
        title: "No painel, com as métricas",
        text: "Dentro de um `Card`, ao lado das métricas do mês. Como o cartão vizinho já mostra o total, o miolo fica só com um rótulo curto (`centerValue={null}`). Abaixo de `md` (768px), os cartões empilham; com o cartão estreito, a legenda desce para baixo da rosca.",
        example: exampleRef(
          "donut-chart-no-painel",
          { "no-painel.tsx": noPainel, "dados.ts": dados },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Chega à área do desenho (uma parada só)." },
      {
        keys: ["→", "↓"],
        action: "Vai à próxima fatia; a dica aparece e o valor e a participação são anunciados.",
      },
      { keys: ["←", "↑"], action: "Volta à fatia anterior." },
      { keys: ["Home", "End"], action: "Vai à primeira e à última fatia." },
      { keys: ["Enter", "Espaço"], action: "Ativa a fatia (`onItemClick` ou `itemHref`)." },
      { keys: ["Esc"], action: "Tira a dica." },
    ],
    notes: [
      "A raiz é um grupo com o nome do `label`; a área do desenho é uma imagem com o mesmo nome e a instrução das setas.",
      "A tabela de dados traz cada fatia com o valor e a participação, e o total no rodapé: é o equivalente do gráfico para o leitor de tela. `showTable` a mostra para todos.",
      "A cor nunca é o único sinal: a legenda nomeia cada fatia e traz a porcentagem, e a dica repete o nome.",
      "No movimento reduzido, o desenho aparece sem a entrada.",
    ],
  },
  related: ["BarChart", "LineChart", "Metric", "Progress"],
  whenToUse:
    "Use para mostrar como um total se divide em poucas partes (até cinco ou seis): vendas por categoria, pedidos por canal.\n\n- Com muitas fatias, ou valores próximos, a comparação pelo ângulo falha: use o **BarChart** deitado.\n- Para valores com sinal (negativos), use o **BarChart**.\n- Para o andamento de uma meta só, use o **Progress**.",
});
