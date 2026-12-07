# Metric

Um número com nome: receita do mês, pedidos, tempo médio de atendimento.
Algarismos tabulares para alinhar em fileira; a variação diz a direção em
texto, não só na cor, e pode ter formato próprio (receita em moeda,
variação em porcentagem). Valor longo quebra linha em vez de vazar.

Para um painel, ponha as métricas numa grade que segue o contêiner (uma
coluna, duas a partir de 640px e quatro a partir de 1024px): um invólucro
`@container` com `grid

```tsx
import { Metric } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `string` | — | O que o número mede ("Receita no mês", "Pedidos em aberto"). |
| `value` | `number \| null` | — | Valor numérico; ausente ou inválido aparece como "—". Com `loading`, pode faltar: o esqueleto ocupa o lugar. |
| `format` | `NumberFormat` | `"integer"` | Mesmos formatos da coluna `number` da `DataTable` (`integer`, `decimal`, `percent`, `currency`, `duration`, `compact`), no `locale` e na `currency` do `KitProvider`. Padrão: `integer`. |
| `fractionDigits` | `number` | — | Casas fixas do valor em `decimal` e `percent` (de 0 a 20). |
| `delta` | `MetricDelta` | — | Variação contra um período anterior: `value`, `label` ("vs. mês anterior"), `goodWhen` (`up` ou `down`), que pinta a seta de bom ou ruim, e `format`/`fractionDigits` próprios (padrão: os da métrica). |
| `loading` | `boolean` | — | Carregando: o número e a variação viram esqueleto, numa região que anuncia "Carregando"; o rótulo continua visível. |
| `prependIcon` | `ReactNode` | — | Ícone antes do rótulo (`<WalletIcon aria-hidden />`), de qualquer biblioteca. |
| `href` | `string` | — | Destino ao clicar: a métrica inteira vira link (pelo `linkRenderer` do `KitProvider`), com uma seta ao lado do rótulo. O nome do link é o rótulo. |
| `className` | `string` | — | Classes extras na raiz da métrica (o `dl`); num cartão, a borda e o espaço. |
| `classNames` | `ClassNames<MetricPart>` | — | Classes por parte (`metricParts`): `label` (o nome), `value` (o número), `trend` (o selo da variação, com a seta) e `icon` (o `prependIcon`). Sem `delta`, `trend` não aparece. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.label`
- `classNames.value`
- `classNames.trend`
- `classNames.icon`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [MetricDelta](https://geminexus.github.io/Reactify/api/tipos/MetricDelta.md), [MetricPart](https://geminexus.github.io/Reactify/api/tipos/MetricPart.md), [NumberFormat](https://geminexus.github.io/Reactify/api/tipos/NumberFormat.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Metric.json](https://geminexus.github.io/Reactify/api/Metric.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
