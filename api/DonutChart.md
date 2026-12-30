# DonutChart

Gráfico de rosca (ou de pizza) para o painel: a participação de cada parte
num total (vendas por categoria, pedidos por canal). O total fica no miolo
e a legenda traz a porcentagem de cada fatia; dica no ponteiro e no teclado
(setas percorrem as fatias) e a tabela de dados equivalente para o leitor
de tela. Para comparar muitos itens ou valores próximos, prefira o
`BarChart`.

```tsx
import { DonutChart } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `string` | — | O que o gráfico mostra ("Vendas por categoria"): o nome que o leitor de tela ouve, o da área do desenho e a legenda da tabela de dados. |
| `items` (obrigatória) | `readonly T[]` | — | As fatias, na ordem em que aparecem (do topo, no sentido horário). |
| `getItemId` | `(item: T) => string` | — | A chave estável do item. Padrão: `item.id`, senão o rótulo. |
| `getItemLabel` | `(item: T) => string` | — | O nome da fatia na legenda, na dica e na tabela. Padrão: `item.label`. |
| `getItemValue` | `(item: T) => number \| null` | — | O valor da fatia. Padrão: `item.value`. Zero, negativo ou ausente não desenha fatia. |
| `getItemColor` | `(item: T, index: number) => KitColor` | — | A cor da fatia. Padrão: `item.color`, senão a próxima da paleta do kit. |
| `type` | `"donut" \| "pie"` | `"donut"` | O desenho: rosca (com o total no miolo) ou pizza cheia. Padrão: `"donut"`. |
| `size` | `number` | — | O diâmetro do desenho, em px. Padrão: 180. |
| `thickness` | `number` | — | A espessura do anel da rosca, em px. Padrão: 15% do diâmetro. |
| `centerValue` | `ReactNode` | — | O número no miolo da rosca. Padrão: a soma dos valores, no `format`. `null` tira. |
| `centerLabel` | `ReactNode` | — | O texto sob o número do miolo. Padrão: "Total". `null` tira. |
| `legend` | `"end" \| "bottom" \| false` | `"end"` | Onde fica a legenda: ao lado do desenho (`"end"`, que desce sozinha quando falta largura) ou embaixo. Padrão: `"end"`. |
| `legendValues` | `"percent" \| "value" \| false` | `"percent"` | O que a legenda mostra ao lado de cada nome: a participação (`"percent"`), o valor (`"value"`) ou nada (`false`). Padrão: `"percent"`. |
| `valueLabel` | `string` | — | O cabeçalho da coluna de valores na tabela de dados. Padrão: "Valor". |
| `categoryLabel` | `string` | — | O cabeçalho da coluna de categorias na tabela de dados. Padrão: "Categoria". |
| `loading` | `boolean` | — | Carregando: um esqueleto no lugar do desenho, numa região que anuncia. |
| `empty` | `ReactNode` | — | O que mostrar sem itens ou sem nenhum valor acima de zero. Padrão: o texto do kit. |
| `showTable` | `boolean` | — | Mostra a tabela de dados abaixo do desenho; sem ela, a tabela é só do leitor de tela. |
| `itemHref` | `(item: T) => string` | — | O destino da fatia: clicar (ou Enter) segue o link do `KitProvider`. |
| `animate` | `boolean` | `true` | O desenho aparece com a entrada do kit (uma vez). Padrão: `true`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<DonutChartPart>` | — | Classes por parte (`donutChartParts`). |
| `slots` | `Slots<{ tooltip: ChartTooltipSlotVars<T>; legend: ChartLegendSlotVars; center: DonutChartCenterSlotVars; }>` | — | Conteúdo das partes: `tooltip` recebe `{ item, label, rows }`; `legend`, `{ entries }`; e `center`, `{ total, text }`. Todos recebem o padrão (`renderDefault`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `format` | `NumberFormat` | `"integer"` | O formato dos valores na dica, na tabela e no eixo: os mesmos do `Metric` (`integer`, `decimal`, `percent`, `currency`, `duration`, `compact`), no `locale` e na `currency` do `KitProvider`. Padrão: `"integer"`. |
| `currency` | `string` | — | A moeda dos valores (código ISO), quando difere da do `KitProvider`. |
| `fractionDigits` | `number` | — | Casas fixas em `decimal` e `percent` (de 0 a 20). |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: T) => void` | Chamado ao clicar numa fatia, ou com Enter nela pelo teclado. |

## Slots

- `slots.tooltip`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChartTooltipSlotVars<T>>`
- `slots.legend`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChartLegendSlotVars>`
- `slots.center`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<DonutChartCenterSlotVars>`

## Partes

- `className`
  - `data-type` (`"donut" | "pie"`): O desenho em vigor (`type`).
  - `data-loading`: Carregando (`loading`).
  - `data-empty`: Sem itens ou sem nenhum valor acima de zero.
- `classNames.plot`
- `classNames.slice`
  - `data-active`: A fatia sob o ponteiro ou o foco.
- `classNames.center`
- `classNames.centerValue`
- `classNames.centerLabel`
- `classNames.legend`
- `classNames.legendItem`
- `classNames.tooltip`
- `classNames.table`
- `classNames.empty`

Tipos do kit citados: [ChartLegendSlotVars](https://geminexus.github.io/Reactify/api/tipos/ChartLegendSlotVars.md), [ChartTooltipSlotVars](https://geminexus.github.io/Reactify/api/tipos/ChartTooltipSlotVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DonutChartCenterSlotVars](https://geminexus.github.io/Reactify/api/tipos/DonutChartCenterSlotVars.md), [DonutChartPart](https://geminexus.github.io/Reactify/api/tipos/DonutChartPart.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [NumberFormat](https://geminexus.github.io/Reactify/api/tipos/NumberFormat.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/DonutChart.json](https://geminexus.github.io/Reactify/api/DonutChart.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
