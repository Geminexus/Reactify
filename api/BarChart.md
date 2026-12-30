# BarChart

Gráfico de barras para o painel: receita por mês, pedidos por status,
ranking de produtos. Barras em pé ou deitadas, lado a lado ou empilhadas,
na largura do contêiner, com eixo formatado pelo `locale`, dica no ponteiro
e no teclado (setas percorrem as categorias) e a tabela de dados
equivalente para o leitor de tela.

```tsx
import { BarChart } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `string` | — | O que o gráfico mostra ("Receita por mês"): o nome que o leitor de tela ouve, o da área do desenho e a legenda da tabela de dados. |
| `direction` | `"vertical" \| "horizontal"` | `"vertical"` | O sentido das barras: em pé, ou deitadas (ranking, rótulos longos). Padrão: `"vertical"`. |
| `stacked` | `boolean` | `false` | Empilha as séries numa barra por categoria, em vez de lado a lado. Padrão: `false`. |
| `valueLabels` | `boolean` | `false` | Escreve o valor na ponta de cada barra (no empilhado, o total). Padrão: `false`. |
| `height` | `number` | — | A altura do desenho, em px; a largura é a do contêiner. Padrão: 240 em pé; deitado, 36 por categoria. |
| `min` | `number` | — | O piso do eixo de valores. Padrão: 0, ou o menor valor quando há negativo. |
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
| `animate` | `boolean` | `true` | As barras aparecem com a entrada do kit (uma vez). Padrão: `true`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<BarChartPart>` | — | Classes por parte (`barChartParts`). |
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
  - `data-direction` (`"vertical" | "horizontal"`): O sentido das barras (`direction`).
  - `data-stacked`: As séries empilhadas (`stacked`).
  - `data-loading`: Carregando (`loading`).
  - `data-empty`: Sem itens ou sem nenhum valor.
- `classNames.plot`
- `classNames.grid`
- `classNames.axis`
- `classNames.axisLabel`
- `classNames.bar`
  - `data-active`: A barra da categoria sob o ponteiro ou o foco.
- `classNames.valueLabel`
- `classNames.legend`
- `classNames.legendItem`
  - `data-hidden`: A série escondida pelo clique na legenda.
- `classNames.tooltip`
- `classNames.table`
- `classNames.empty`

Tipos do kit citados: [BarChartPart](https://geminexus.github.io/Reactify/api/tipos/BarChartPart.md), [ChartLegendSlotVars](https://geminexus.github.io/Reactify/api/tipos/ChartLegendSlotVars.md), [ChartSeries](https://geminexus.github.io/Reactify/api/tipos/ChartSeries.md), [ChartTooltipSlotVars](https://geminexus.github.io/Reactify/api/tipos/ChartTooltipSlotVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [NumberFormat](https://geminexus.github.io/Reactify/api/tipos/NumberFormat.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/BarChart.json](https://geminexus.github.io/Reactify/api/BarChart.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
