# DonutChart

Gráfico de rosca (ou de pizza) para o painel: a participação de cada parte num total, com o total no miolo, legenda com a porcentagem, dica e a tabela de dados para o leitor de tela.

```tsx
import { DonutChart } from "@geminexus/reactify";
```

## API

### Props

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

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: T) => void` | Chamado ao clicar numa fatia, ou com Enter nela pelo teclado. |

### Slots

- `slots.tooltip`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChartTooltipSlotVars<T>>`
- `slots.legend`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChartLegendSlotVars>`
- `slots.center`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<DonutChartCenterSlotVars>`

### Partes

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

## Anatomia

- `className`: Raiz
- `classNames.plot`: Área do desenho
- `classNames.slice`: Fatia
- `classNames.center`: Miolo
- `classNames.centerValue`: Número do miolo
- `classNames.centerLabel`: Texto do miolo
- `classNames.legend`: Legenda
- `classNames.legendItem`: Item da legenda
- `classNames.tooltip`: Dica
- `classNames.table`: Tabela de dados
- `classNames.empty`: Vazio

## Guia

### Props

#### Partes de um total

O mínimo é `label` e `items`: cada item traz o `label` da fatia e o `value` (com o dado do app, `getItemLabel` e `getItemValue`). As fatias saem do topo, no sentido horário, na ordem dada: ordene do maior para o menor. O miolo mostra a soma, no `format` pedido, com “Total” embaixo; `centerValue` e `centerLabel` trocam os dois (ou tiram, com `null`). Valor zero, negativo ou ausente não vira fatia.

```tsx title="vendas-por-categoria.tsx"
import { DonutChart } from "@geminexus/reactify";

import { salesByCategory } from "./dados";

function SalesByCategory() {
  return (
    <div className="w-full max-w-md">
      {/* O total fica no miolo, no `format` pedido, e a legenda traz a
          participação de cada categoria. */}
      <DonutChart
        label="Vendas do mês por categoria"
        items={salesByCategory}
        format="currency"
        centerLabel="Vendas no mês"
        valueLabel="Vendas"
      />
    </div>
  );
}
```

```ts title="dados.ts"
/** As vendas do mês por categoria de produto, na moeda do provider. */
export interface CategorySales {
  id: string;
  label: string;
  value: number;
}

export const salesByCategory: CategorySales[] = [
  { id: "cafes", label: "Cafés", value: 21_480 },
  { id: "mercearia", label: "Mercearia", value: 14_260 },
  { id: "laticinios", label: "Laticínios", value: 8_920 },
  { id: "limpeza", label: "Limpeza", value: 4_870 },
  { id: "outros", label: "Outros", value: 2_170 },
];

/** Os pedidos do mês pelo canal em que chegaram. */
export const ordersByChannel = [
  { label: "Loja", value: 412 },
  { label: "Site", value: 286 },
  { label: "WhatsApp", value: 148 },
  { label: "Telefone", value: 39 },
];
```

#### Legenda, cores e clique

`legend` é `"end"` (ao lado; desce sozinha quando falta largura), `"bottom"` ou `false`. `legendValues` escolhe o que vai ao lado de cada nome: a participação (`"percent"`, o padrão), o valor (`"value"`) ou nada. A cor de cada fatia vem do `color` do item ou de `getItemColor`; sem eles, da paleta do kit. Passar o ponteiro num item da legenda destaca a fatia. `onItemClick` recebe o item ao clicar numa fatia ou com Enter nela; `itemHref` a torna um link.

```tsx title="canais.tsx"
import { DonutChart, toast } from "@geminexus/reactify";

import { ordersByChannel } from "./dados";

function OrdersByChannel() {
  return (
    <div className="w-full max-w-md">
      {/* A legenda embaixo, com a contagem no lugar da porcentagem, e a cor
          de cada fatia escolhida pelo app. Clicar numa fatia filtra a lista. */}
      <DonutChart
        label="Pedidos do mês por canal"
        items={ordersByChannel}
        getItemColor={(_, index) => (["primary", "progress", "success", "neutral"] as const)[index]}
        legend="bottom"
        legendValues="value"
        centerLabel="Pedidos"
        valueLabel="Pedidos"
        categoryLabel="Canal"
        onItemClick={(channel) => toast(`Filtrar por ${channel.label}`)}
      />
    </div>
  );
}
```

```ts title="dados.ts"
/** As vendas do mês por categoria de produto, na moeda do provider. */
export interface CategorySales {
  id: string;
  label: string;
  value: number;
}

export const salesByCategory: CategorySales[] = [
  { id: "cafes", label: "Cafés", value: 21_480 },
  { id: "mercearia", label: "Mercearia", value: 14_260 },
  { id: "laticinios", label: "Laticínios", value: 8_920 },
  { id: "limpeza", label: "Limpeza", value: 4_870 },
  { id: "outros", label: "Outros", value: 2_170 },
];

/** Os pedidos do mês pelo canal em que chegaram. */
export const ordersByChannel = [
  { label: "Loja", value: 412 },
  { label: "Site", value: 286 },
  { label: "WhatsApp", value: 148 },
  { label: "Telefone", value: 39 },
];
```

#### Pizza e tamanho

`type="pie"` fecha o miolo. `size` é o diâmetro em px (padrão 180) e `thickness`, a espessura do anel da rosca (padrão 15% do diâmetro).

```tsx title="pizza.tsx"
import { DonutChart } from "@geminexus/reactify";

import { ordersByChannel } from "./dados";

function ChannelsPie() {
  return (
    <div className="w-full max-w-md">
      {/* `type="pie"` fecha o miolo: sem total no centro, só as fatias. */}
      <DonutChart
        label="Pedidos do mês por canal"
        type="pie"
        size={160}
        items={ordersByChannel}
        valueLabel="Pedidos"
        categoryLabel="Canal"
      />
    </div>
  );
}
```

```ts title="dados.ts"
/** As vendas do mês por categoria de produto, na moeda do provider. */
export interface CategorySales {
  id: string;
  label: string;
  value: number;
}

export const salesByCategory: CategorySales[] = [
  { id: "cafes", label: "Cafés", value: 21_480 },
  { id: "mercearia", label: "Mercearia", value: 14_260 },
  { id: "laticinios", label: "Laticínios", value: 8_920 },
  { id: "limpeza", label: "Limpeza", value: 4_870 },
  { id: "outros", label: "Outros", value: 2_170 },
];

/** Os pedidos do mês pelo canal em que chegaram. */
export const ordersByChannel = [
  { label: "Loja", value: 412 },
  { label: "Site", value: 286 },
  { label: "WhatsApp", value: 148 },
  { label: "Telefone", value: 39 },
];
```

#### Carregando, vazio e a tabela

`loading` troca o desenho por um esqueleto, numa região que anuncia o carregamento. Sem itens (ou sem valor acima de zero), aparece o `empty`. A tabela de dados, com o valor, a participação e o total, existe sempre para o leitor de tela; `showTable` a põe à vista.

```tsx title="estados.tsx"
import { ButtonToggle, DonutChart, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { salesByCategory } from "./dados";

const states = [
  { value: "dados", label: "Com dados" },
  { value: "carregando", label: "Carregando" },
  { value: "vazio", label: "Vazio" },
  { value: "tabela", label: "Com a tabela" },
];

function ChartStates() {
  const [state, setState] = useState(["dados"]);
  const current = state[0];
  return (
    <Stack gap="md" className="w-full max-w-md">
      <ButtonToggle
        label="Estado do gráfico"
        items={states}
        value={state}
        onValueChange={setState}
        mandatory
      />
      <DonutChart
        label="Vendas do mês por categoria"
        loading={current === "carregando"}
        items={current === "vazio" ? [] : salesByCategory}
        empty="Nenhuma venda neste mês."
        showTable={current === "tabela"}
        format="currency"
        valueLabel="Vendas"
      />
    </Stack>
  );
}
```

```ts title="dados.ts"
/** As vendas do mês por categoria de produto, na moeda do provider. */
export interface CategorySales {
  id: string;
  label: string;
  value: number;
}

export const salesByCategory: CategorySales[] = [
  { id: "cafes", label: "Cafés", value: 21_480 },
  { id: "mercearia", label: "Mercearia", value: 14_260 },
  { id: "laticinios", label: "Laticínios", value: 8_920 },
  { id: "limpeza", label: "Limpeza", value: 4_870 },
  { id: "outros", label: "Outros", value: 2_170 },
];

/** Os pedidos do mês pelo canal em que chegaram. */
export const ordersByChannel = [
  { label: "Loja", value: 412 },
  { label: "Site", value: 286 },
  { label: "WhatsApp", value: 148 },
  { label: "Telefone", value: 39 },
];
```

### Exemplos

#### No painel, com as métricas

Dentro de um `Card`, ao lado das métricas do mês. Como o cartão vizinho já mostra o total, o miolo fica só com um rótulo curto (`centerValue={null}`). Abaixo de `md` (768px), os cartões empilham; com o cartão estreito, a legenda desce para baixo da rosca.

```tsx title="no-painel.tsx"
import { Card, Col, DonutChart, Metric, Row, Stack } from "@geminexus/reactify";

import { ordersByChannel, salesByCategory } from "./dados";

function SalesPanel() {
  const sales = salesByCategory.reduce((sum, category) => sum + category.value, 0);
  const orders = ordersByChannel.reduce((sum, channel) => sum + channel.value, 0);
  return (
    <Row gap="md">
      <Col cols={12} md={5}>
        <Stack gap="md" className="h-full">
          <Card variant="outlined">
            <Metric size="lg" label="Vendas no mês" value={sales} format="currency" />
          </Card>
          <Card variant="outlined">
            <Metric label="Ticket médio" value={sales / orders} format="currency" />
          </Card>
        </Stack>
      </Col>
      <Col cols={12} md={7}>
        <Card variant="outlined" title="Vendas por categoria" subtitle="Março de 2026">
          <DonutChart
            label="Vendas do mês por categoria"
            size={160}
            items={salesByCategory}
            format="currency"
            // O número do cartão ao lado já diz o total: o miolo fica só com o rótulo curto.
            centerValue={null}
            centerLabel="5 categorias"
            valueLabel="Vendas"
          />
        </Card>
      </Col>
    </Row>
  );
}
```

```ts title="dados.ts"
/** As vendas do mês por categoria de produto, na moeda do provider. */
export interface CategorySales {
  id: string;
  label: string;
  value: number;
}

export const salesByCategory: CategorySales[] = [
  { id: "cafes", label: "Cafés", value: 21_480 },
  { id: "mercearia", label: "Mercearia", value: 14_260 },
  { id: "laticinios", label: "Laticínios", value: 8_920 },
  { id: "limpeza", label: "Limpeza", value: 4_870 },
  { id: "outros", label: "Outros", value: 2_170 },
];

/** Os pedidos do mês pelo canal em que chegaram. */
export const ordersByChannel = [
  { label: "Loja", value: 412 },
  { label: "Site", value: 286 },
  { label: "WhatsApp", value: 148 },
  { label: "Telefone", value: 39 },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Chega à área do desenho (uma parada só). |
| `→` `↓` | Vai à próxima fatia; a dica aparece e o valor e a participação são anunciados. |
| `←` `↑` | Volta à fatia anterior. |
| `Home` `End` | Vai à primeira e à última fatia. |
| `Enter` `Espaço` | Ativa a fatia (`onItemClick` ou `itemHref`). |
| `Esc` | Tira a dica. |

- A raiz é um grupo com o nome do `label`; a área do desenho é uma imagem com o mesmo nome e a instrução das setas.
- A tabela de dados traz cada fatia com o valor e a participação, e o total no rodapé: é o equivalente do gráfico para o leitor de tela. `showTable` a mostra para todos.
- A cor nunca é o único sinal: a legenda nomeia cada fatia e traz a porcentagem, e a dica repete o nome.
- No movimento reduzido, o desenho aparece sem a entrada.

## Quando usar e quando não usar

Use para mostrar como um total se divide em poucas partes (até cinco ou seis): vendas por categoria, pedidos por canal.

- Com muitas fatias, ou valores próximos, a comparação pelo ângulo falha: use o **BarChart** deitado.
- Para valores com sinal (negativos), use o **BarChart**.
- Para o andamento de uma meta só, use o **Progress**.

## Veja também

- [BarChart](https://geminexus.github.io/Reactify/componentes/bar-chart.md)
- [LineChart](https://geminexus.github.io/Reactify/componentes/line-chart.md)
- [Metric](https://geminexus.github.io/Reactify/componentes/metric.md)
- [Progress](https://geminexus.github.io/Reactify/componentes/progress.md)
