# LineChart

Gráfico de linha para o painel: a evolução de um ou mais números no tempo
(pedidos por semana, receita e despesa por mês). Linha ou área, na largura
do contêiner, com eixo formatado pelo `locale`, dica no ponteiro e no
teclado (setas percorrem os pontos) e a tabela de dados equivalente para o
leitor de tela. Valor ausente abre um buraco na linha, sem inventar ponto.

```tsx
import { LineChart } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `string` | — | O que o gráfico mostra ("Pedidos por semana"): o nome que o leitor de tela ouve, o da área do desenho e a legenda da tabela de dados. |
| `type` | `"line" \| "area"` | `"line"` | O desenho: só a linha, ou a linha com a área preenchida até a base. Padrão: `"line"`. |
| `smooth` | `boolean` | `true` | Linha arredondada entre os pontos (`true`) ou reta. Padrão: `true`. |
| `dots` | `boolean` | `false` | Marca todos os pontos; sem ela, só o da categoria ativa aparece. Padrão: `false`. |
| `height` | `number` | — | A altura do desenho, em px; a largura é a do contêiner. Padrão: 240. |
| `min` | `number` | — | O piso do eixo de valores. Padrão: o menor valor, arredondado (na área, o zero). |
| `max` | `number` | — | O teto do eixo de valores. Padrão: o maior valor, arredondado para cima. |
| `grid` | `boolean` | `true` | As linhas de grade do eixo de valores. Padrão: `true`. |
| `legend` | `"top" \| "bottom" \| false` | — | Onde fica a legenda das séries; clicar num item mostra e esconde a série. Padrão: `"bottom"` com mais de uma série, `false` com uma só. |
| `tickFormat` | `NumberFormat` | — | O formato das marcas do eixo, quando difere do `format` (`"compact"` encurta "48 mil"). |
| `valueLabel` | `string` | — | O nome da série única na tabela de dados. Padrão: "Valor". |
| `categoryLabel` | `string` | — | O cabeçalho da coluna de categorias na tabela de dados. Padrão: "Categoria". |
| `loading` | `boolean` | — | Carregando: um esqueleto na altura do desenho, numa região que anuncia. |
| `empty` | `ReactNode` | — | O que mostrar sem itens ou sem nenhum valor. Padrão: o texto do kit. |
| `showTable` | `boolean` | — | Mostra a tabela de dados abaixo do desenho; sem ela, a tabela é só do leitor de tela. |
| `itemHref` | `(item: T) => string` | — | O destino da categoria: clicar (ou Enter) segue o link do `KitProvider`. |
| `animate` | `boolean` | `true` | A linha se desenha ao aparecer (uma vez). Padrão: `true`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<LineChartPart>` | — | Classes por parte (`lineChartParts`). |
| `slots` | `Slots<{ tooltip: ChartTooltipSlotVars<T>; legend: ChartLegendSlotVars; }>` | — | Conteúdo das partes: `tooltip` recebe `{ item, label, rows }` e `legend`, `{ entries, toggle }`; os dois recebem o padrão (`renderDefault`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `items` (obrigatória) | `readonly T[]` | — | Os itens, um por categoria do eixo, na ordem em que aparecem. |
| `getItemId` | `(item: T) => string` | — | A chave estável do item. Padrão: `item.id`, senão o rótulo. |
| `getItemLabel` | `(item: T) => string` | — | O rótulo da categoria no eixo, na dica e na tabela. Padrão: `item.label`. |
| `getItemValue` | `(item: T) => number \| null` | — | O valor do item na série única (sem `series`). Padrão: `item.value`. |
| `series` | `readonly ChartSeries<T>[]` | — | As séries, quando há mais de uma: cada uma com a `key` (o campo do item que guarda o valor, ou um `getValue`), o `label` e a cor. Sem ela, o gráfico tem uma série só, lida de `item.value`. @example series={[{ key: "receita", label: "Receita" }, { key: "despesa", label: "Despesa", color: "warning" }]} |
| `color` | `KitColor` | `"primary"` | A cor da série única: um tom do kit ou uma cor CSS. Padrão: `"primary"`. |
| `format` | `NumberFormat` | `"integer"` | O formato dos valores na dica, na tabela e no eixo: os mesmos do `Metric` (`integer`, `decimal`, `percent`, `currency`, `duration`, `compact`), no `locale` e na `currency` do `KitProvider`. Padrão: `"integer"`. |
| `currency` | `string` | — | A moeda dos valores (código ISO), quando difere da do `KitProvider`. |
| `fractionDigits` | `number` | — | Casas fixas em `decimal` e `percent` (de 0 a 20). |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: T) => void` | Chamado ao clicar numa categoria, ou com Enter nela pelo teclado. |

## Slots

- `slots.tooltip`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChartTooltipSlotVars<T>>`
- `slots.legend`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChartLegendSlotVars>`

## Partes

- `className`
  - `data-type` (`"line" | "area"`): O desenho em vigor (`type`).
  - `data-loading`: Carregando (`loading`).
  - `data-empty`: Sem itens ou sem nenhum valor.
- `classNames.plot`
- `classNames.grid`
- `classNames.axis`
- `classNames.axisLabel`
- `classNames.line`
- `classNames.area`
- `classNames.dot`
  - `data-active`: O ponto da categoria sob o ponteiro ou o foco.
- `classNames.legend`
- `classNames.legendItem`
  - `data-hidden`: A série escondida pelo clique na legenda.
- `classNames.tooltip`
- `classNames.table`
- `classNames.empty`

Tipos do kit citados: [ChartLegendSlotVars](https://geminexus.github.io/Reactify/api/tipos/ChartLegendSlotVars.md), [ChartSeries](https://geminexus.github.io/Reactify/api/tipos/ChartSeries.md), [ChartTooltipSlotVars](https://geminexus.github.io/Reactify/api/tipos/ChartTooltipSlotVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [LineChartPart](https://geminexus.github.io/Reactify/api/tipos/LineChartPart.md), [NumberFormat](https://geminexus.github.io/Reactify/api/tipos/NumberFormat.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/LineChart.json](https://geminexus.github.io/Reactify/api/LineChart.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
