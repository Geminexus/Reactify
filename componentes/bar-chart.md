# BarChart

Gráfico de barras para o painel: em pé ou deitadas, lado a lado ou empilhadas, com eixo formatado, legenda, dica e a tabela de dados para o leitor de tela.

```tsx
import { BarChart } from "@geminexus/reactify";
```

## API

### Props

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

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: T) => void` | Chamado ao clicar numa categoria, ou com Enter nela pelo teclado. |

### Slots

- `slots.tooltip`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChartTooltipSlotVars<T>>`
- `slots.legend`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChartLegendSlotVars>`

### Partes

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

## Anatomia

- `className`: Raiz
- `classNames.plot`: Área do desenho
- `classNames.grid`: Linha de grade
- `classNames.axis`: Linha de base
- `classNames.axisLabel`: Texto do eixo
- `classNames.bar`: Barra
- `classNames.valueLabel`: Valor na barra
- `classNames.legend`: Legenda
- `classNames.legendItem`: Item da legenda
- `classNames.tooltip`: Dica
- `classNames.table`: Tabela de dados
- `classNames.empty`: Vazio

## Guia

### Props

#### Uma série

O mínimo é `label` e `items`: cada item traz o `label` da categoria e o `value`. Com o dado do app, `getItemLabel` e `getItemValue` dizem de onde saem (aqui, a receita de cada mês). `format` vale na dica e na tabela, com os mesmos formatos da `Metric`, no `locale` e na `currency` do `KitProvider`; `tickFormat` troca o do eixo, e `compact` abrevia “40 mil”. A largura é a do contêiner e a altura vem de `height` (padrão 240 px).

```tsx title="receita-por-mes.tsx"
import { BarChart } from "@geminexus/reactify";

import { semester } from "./dados";

function RevenuePerMonth() {
  return (
    <div className="w-full max-w-2xl">
      {/* Uma série só: o valor sai de `getItemValue`. O eixo abrevia
          ("40 mil") e a dica e a tabela trazem o valor inteiro, em moeda. */}
      <BarChart
        label="Receita por mês"
        items={semester}
        getItemValue={(month) => month.receita}
        format="currency"
        tickFormat="compact"
        valueLabel="Receita"
        categoryLabel="Mês"
      />
    </div>
  );
}
```

```ts title="dados.ts"
/** Receita e despesa da loja em cada mês do semestre, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const semester: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
];

/** Pedidos de cada mês pelo estado em que terminaram. */
export interface MonthOrders {
  label: string;
  entregues: number;
  emRota: number;
  cancelados: number;
}

export const ordersByStatus: MonthOrders[] = [
  { label: "Jan", entregues: 312, emRota: 0, cancelados: 18 },
  { label: "Fev", entregues: 287, emRota: 0, cancelados: 22 },
  { label: "Mar", entregues: 341, emRota: 0, cancelados: 15 },
  { label: "Abr", entregues: 366, emRota: 0, cancelados: 19 },
  { label: "Mai", entregues: 402, emRota: 0, cancelados: 24 },
  { label: "Jun", entregues: 318, emRota: 64, cancelados: 11 },
];

/** Os produtos mais vendidos do mês, em unidades. */
export interface ProductSales {
  id: string;
  name: string;
  units: number;
}

export const topProducts: ProductSales[] = [
  { id: "CAF-500", name: "Café torrado e moído, 500 g", units: 1_284 },
  { id: "ARZ-5KG", name: "Arroz tipo 1, 5 kg", units: 962 },
  { id: "FEJ-1KG", name: "Feijão carioca, 1 kg", units: 871 },
  { id: "OLE-900", name: "Óleo de soja, 900 ml", units: 655 },
  { id: "ACU-1KG", name: "Açúcar cristal, 1 kg", units: 548 },
  { id: "MAC-500", name: "Macarrão espaguete, 500 g", units: 402 },
];
```

#### Várias séries e a legenda

`series` lista as séries: a `key` é o campo do item com o valor (ou passe `getValue`), o `label` vai à legenda, à dica e à tabela, e `color` é um tom do kit ou uma cor CSS. Sem `color`, cada série pega a próxima cor da paleta do kit, que passa contraste nos dois temas. Use o tom pelo significado (despesa em `warning`), não para enfeitar. Clicar num item da legenda esconde a série e o eixo se ajusta; a última à vista não some. `legend` é `"bottom"`, `"top"` ou `false`.

```tsx title="receita-e-despesa.tsx"
import { BarChart } from "@geminexus/reactify";

import { semester } from "./dados";

function RevenueAndExpenses() {
  return (
    <div className="w-full max-w-2xl">
      {/* Duas séries lado a lado. A `key` é o campo do item com o valor; a
          legenda mostra e esconde cada série no clique. */}
      <BarChart
        label="Receita e despesa por mês"
        items={semester}
        series={[
          { key: "receita", label: "Receita" },
          { key: "despesa", label: "Despesa", color: "warning" },
        ]}
        format="currency"
        tickFormat="compact"
        categoryLabel="Mês"
      />
    </div>
  );
}
```

```ts title="dados.ts"
/** Receita e despesa da loja em cada mês do semestre, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const semester: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
];

/** Pedidos de cada mês pelo estado em que terminaram. */
export interface MonthOrders {
  label: string;
  entregues: number;
  emRota: number;
  cancelados: number;
}

export const ordersByStatus: MonthOrders[] = [
  { label: "Jan", entregues: 312, emRota: 0, cancelados: 18 },
  { label: "Fev", entregues: 287, emRota: 0, cancelados: 22 },
  { label: "Mar", entregues: 341, emRota: 0, cancelados: 15 },
  { label: "Abr", entregues: 366, emRota: 0, cancelados: 19 },
  { label: "Mai", entregues: 402, emRota: 0, cancelados: 24 },
  { label: "Jun", entregues: 318, emRota: 64, cancelados: 11 },
];

/** Os produtos mais vendidos do mês, em unidades. */
export interface ProductSales {
  id: string;
  name: string;
  units: number;
}

export const topProducts: ProductSales[] = [
  { id: "CAF-500", name: "Café torrado e moído, 500 g", units: 1_284 },
  { id: "ARZ-5KG", name: "Arroz tipo 1, 5 kg", units: 962 },
  { id: "FEJ-1KG", name: "Feijão carioca, 1 kg", units: 871 },
  { id: "OLE-900", name: "Óleo de soja, 900 ml", units: 655 },
  { id: "ACU-1KG", name: "Açúcar cristal, 1 kg", units: 548 },
  { id: "MAC-500", name: "Macarrão espaguete, 500 g", units: 402 },
];
```

#### Empilhadas

`stacked` soma as séries numa barra por categoria: a altura é o total e cada cor, a parte. Serve quando o total importa tanto quanto a divisão (pedidos do mês por estado). `valueLabels` escreve o valor na barra; no empilhado, o total. Em pé, o valor que não cabe na largura da barra não aparece.

```tsx title="pedidos-por-status.tsx"
import { BarChart } from "@geminexus/reactify";

import { ordersByStatus } from "./dados";

function OrdersByStatus() {
  return (
    <div className="w-full max-w-2xl">
      {/* `stacked` empilha as séries numa barra por mês: a altura é o total
          de pedidos e as cores, a parte de cada estado. */}
      <BarChart
        label="Pedidos por mês, pelo estado final"
        items={ordersByStatus}
        series={[
          { key: "entregues", label: "Entregues", color: "success" },
          { key: "emRota", label: "Em rota", color: "progress" },
          { key: "cancelados", label: "Cancelados", color: "danger" },
        ]}
        stacked
        valueLabels
        legend="top"
        categoryLabel="Mês"
      />
    </div>
  );
}
```

```ts title="dados.ts"
/** Receita e despesa da loja em cada mês do semestre, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const semester: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
];

/** Pedidos de cada mês pelo estado em que terminaram. */
export interface MonthOrders {
  label: string;
  entregues: number;
  emRota: number;
  cancelados: number;
}

export const ordersByStatus: MonthOrders[] = [
  { label: "Jan", entregues: 312, emRota: 0, cancelados: 18 },
  { label: "Fev", entregues: 287, emRota: 0, cancelados: 22 },
  { label: "Mar", entregues: 341, emRota: 0, cancelados: 15 },
  { label: "Abr", entregues: 366, emRota: 0, cancelados: 19 },
  { label: "Mai", entregues: 402, emRota: 0, cancelados: 24 },
  { label: "Jun", entregues: 318, emRota: 64, cancelados: 11 },
];

/** Os produtos mais vendidos do mês, em unidades. */
export interface ProductSales {
  id: string;
  name: string;
  units: number;
}

export const topProducts: ProductSales[] = [
  { id: "CAF-500", name: "Café torrado e moído, 500 g", units: 1_284 },
  { id: "ARZ-5KG", name: "Arroz tipo 1, 5 kg", units: 962 },
  { id: "FEJ-1KG", name: "Feijão carioca, 1 kg", units: 871 },
  { id: "OLE-900", name: "Óleo de soja, 900 ml", units: 655 },
  { id: "ACU-1KG", name: "Açúcar cristal, 1 kg", units: 548 },
  { id: "MAC-500", name: "Macarrão espaguete, 500 g", units: 402 },
];
```

#### Deitadas, para ranking

`direction="horizontal"` deita as barras: o nome da categoria fica ao lado, sem cortar nem inclinar, e a altura cresce com a quantidade de itens (36 px cada, ou a `height` dada). É a forma do ranking e de toda lista com rótulo longo. `onItemClick` recebe o item ao clicar numa categoria ou com Enter nela; `itemHref` a torna um link do `KitProvider`.

```tsx title="mais-vendidos.tsx"
import { BarChart, toast } from "@geminexus/reactify";

import { topProducts } from "./dados";

function TopProducts() {
  return (
    <div className="w-full max-w-2xl">
      {/* Deitado, o nome longo do produto cabe ao lado da barra, e o valor
          fica escrito na ponta. Clicar (ou Enter) abre o produto. */}
      <BarChart
        label="Produtos mais vendidos no mês, em unidades"
        direction="horizontal"
        items={topProducts}
        getItemId={(product) => product.id}
        getItemLabel={(product) => product.name}
        getItemValue={(product) => product.units}
        valueLabels
        grid={false}
        valueLabel="Unidades"
        categoryLabel="Produto"
        onItemClick={(product) => toast(`Abrir ${product.name}`)}
      />
    </div>
  );
}
```

```ts title="dados.ts"
/** Receita e despesa da loja em cada mês do semestre, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const semester: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
];

/** Pedidos de cada mês pelo estado em que terminaram. */
export interface MonthOrders {
  label: string;
  entregues: number;
  emRota: number;
  cancelados: number;
}

export const ordersByStatus: MonthOrders[] = [
  { label: "Jan", entregues: 312, emRota: 0, cancelados: 18 },
  { label: "Fev", entregues: 287, emRota: 0, cancelados: 22 },
  { label: "Mar", entregues: 341, emRota: 0, cancelados: 15 },
  { label: "Abr", entregues: 366, emRota: 0, cancelados: 19 },
  { label: "Mai", entregues: 402, emRota: 0, cancelados: 24 },
  { label: "Jun", entregues: 318, emRota: 64, cancelados: 11 },
];

/** Os produtos mais vendidos do mês, em unidades. */
export interface ProductSales {
  id: string;
  name: string;
  units: number;
}

export const topProducts: ProductSales[] = [
  { id: "CAF-500", name: "Café torrado e moído, 500 g", units: 1_284 },
  { id: "ARZ-5KG", name: "Arroz tipo 1, 5 kg", units: 962 },
  { id: "FEJ-1KG", name: "Feijão carioca, 1 kg", units: 871 },
  { id: "OLE-900", name: "Óleo de soja, 900 ml", units: 655 },
  { id: "ACU-1KG", name: "Açúcar cristal, 1 kg", units: 548 },
  { id: "MAC-500", name: "Macarrão espaguete, 500 g", units: 402 },
];
```

#### Carregando, vazio e a tabela

`loading` troca o desenho por um esqueleto da mesma altura, numa região que anuncia o carregamento. Sem itens (ou sem nenhum valor), aparece o `empty`, com o texto do kit por padrão. A tabela de dados existe sempre para o leitor de tela; `showTable` a põe à vista, embaixo do gráfico.

```tsx title="estados.tsx"
import { BarChart, ButtonToggle, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { semester } from "./dados";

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
    <Stack gap="md" className="w-full max-w-2xl">
      <ButtonToggle
        label="Estado do gráfico"
        items={states}
        value={state}
        onValueChange={setState}
        mandatory
      />
      <BarChart
        label="Receita por mês"
        // Carregando, o esqueleto ocupa a altura do desenho; sem itens, o
        // `empty` diz o que falta, no lugar do texto padrão do kit.
        loading={current === "carregando"}
        items={current === "vazio" ? [] : semester}
        getItemValue={(month) => month.receita}
        empty="Nenhuma venda registrada neste período."
        // A tabela de dados fica à vista com `showTable`; sem ela, é só do leitor de tela.
        showTable={current === "tabela"}
        format="currency"
        tickFormat="compact"
        valueLabel="Receita"
        categoryLabel="Mês"
      />
    </Stack>
  );
}
```

```ts title="dados.ts"
/** Receita e despesa da loja em cada mês do semestre, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const semester: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
];

/** Pedidos de cada mês pelo estado em que terminaram. */
export interface MonthOrders {
  label: string;
  entregues: number;
  emRota: number;
  cancelados: number;
}

export const ordersByStatus: MonthOrders[] = [
  { label: "Jan", entregues: 312, emRota: 0, cancelados: 18 },
  { label: "Fev", entregues: 287, emRota: 0, cancelados: 22 },
  { label: "Mar", entregues: 341, emRota: 0, cancelados: 15 },
  { label: "Abr", entregues: 366, emRota: 0, cancelados: 19 },
  { label: "Mai", entregues: 402, emRota: 0, cancelados: 24 },
  { label: "Jun", entregues: 318, emRota: 64, cancelados: 11 },
];

/** Os produtos mais vendidos do mês, em unidades. */
export interface ProductSales {
  id: string;
  name: string;
  units: number;
}

export const topProducts: ProductSales[] = [
  { id: "CAF-500", name: "Café torrado e moído, 500 g", units: 1_284 },
  { id: "ARZ-5KG", name: "Arroz tipo 1, 5 kg", units: 962 },
  { id: "FEJ-1KG", name: "Feijão carioca, 1 kg", units: 871 },
  { id: "OLE-900", name: "Óleo de soja, 900 ml", units: 655 },
  { id: "ACU-1KG", name: "Açúcar cristal, 1 kg", units: 548 },
  { id: "MAC-500", name: "Macarrão espaguete, 500 g", units: 402 },
];
```

### Exemplos

#### No painel, ao lado da métrica

Dentro de um `Card`, com a `Metric` do total ao lado. O gráfico segue a largura do cartão: abaixo de `md` (768px), os dois cartões empilham e os rótulos do eixo que não cabem somem de dois em dois, em vez de se sobrepor.

```tsx title="no-painel.tsx"
import { BarChart, Card, Col, Metric, Row } from "@geminexus/reactify";

import { semester } from "./dados";

function RevenuePanel() {
  const total = semester.reduce((sum, month) => sum + month.receita, 0);
  const last = semester[semester.length - 1];
  const previous = semester[semester.length - 2];
  return (
    <Row gap="md">
      <Col cols={12} md={4}>
        <Card variant="outlined" className="h-full">
          <Metric
            size="lg"
            label="Receita no semestre"
            value={total}
            format="currency"
            delta={{
              value: (last.receita - previous.receita) / previous.receita,
              format: "percent",
              fractionDigits: 1,
              label: "junho vs. maio",
              goodWhen: "up",
            }}
          />
        </Card>
      </Col>
      <Col cols={12} md={8}>
        <Card variant="outlined" title="Receita e despesa" subtitle="Janeiro a junho">
          <BarChart
            label="Receita e despesa por mês"
            height={200}
            items={semester}
            series={[
              { key: "receita", label: "Receita" },
              { key: "despesa", label: "Despesa", color: "warning" },
            ]}
            format="currency"
            tickFormat="compact"
            categoryLabel="Mês"
          />
        </Card>
      </Col>
    </Row>
  );
}
```

```ts title="dados.ts"
/** Receita e despesa da loja em cada mês do semestre, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const semester: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
];

/** Pedidos de cada mês pelo estado em que terminaram. */
export interface MonthOrders {
  label: string;
  entregues: number;
  emRota: number;
  cancelados: number;
}

export const ordersByStatus: MonthOrders[] = [
  { label: "Jan", entregues: 312, emRota: 0, cancelados: 18 },
  { label: "Fev", entregues: 287, emRota: 0, cancelados: 22 },
  { label: "Mar", entregues: 341, emRota: 0, cancelados: 15 },
  { label: "Abr", entregues: 366, emRota: 0, cancelados: 19 },
  { label: "Mai", entregues: 402, emRota: 0, cancelados: 24 },
  { label: "Jun", entregues: 318, emRota: 64, cancelados: 11 },
];

/** Os produtos mais vendidos do mês, em unidades. */
export interface ProductSales {
  id: string;
  name: string;
  units: number;
}

export const topProducts: ProductSales[] = [
  { id: "CAF-500", name: "Café torrado e moído, 500 g", units: 1_284 },
  { id: "ARZ-5KG", name: "Arroz tipo 1, 5 kg", units: 962 },
  { id: "FEJ-1KG", name: "Feijão carioca, 1 kg", units: 871 },
  { id: "OLE-900", name: "Óleo de soja, 900 ml", units: 655 },
  { id: "ACU-1KG", name: "Açúcar cristal, 1 kg", units: 548 },
  { id: "MAC-500", name: "Macarrão espaguete, 500 g", units: 402 },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Chega à área do desenho (uma parada só) e aos itens da legenda. |
| `→` `↓` | Vai à próxima categoria; a dica aparece e o valor é anunciado. |
| `←` `↑` | Volta à categoria anterior. |
| `Home` `End` | Vai à primeira e à última categoria. |
| `Enter` `Espaço` | Ativa a categoria (`onItemClick` ou `itemHref`). |
| `Esc` | Tira a dica. |

- A raiz é um grupo com o nome do `label`; a área do desenho é uma imagem com o mesmo nome e a instrução das setas.
- A tabela de dados traz cada categoria e o valor de cada série, formatados: é o equivalente do gráfico para o leitor de tela. `showTable` a mostra para todos.
- A cor nunca é o único sinal: a legenda nomeia cada série, a série escondida fica riscada, com a amostra de cor vazada, e a dica repete o nome ao lado do valor.
- Os itens da legenda são botões com `aria-pressed`.
- No movimento reduzido, as barras já nascem desenhadas.

## Quando usar e quando não usar

Use para comparar valores entre categorias: receita por mês, pedidos por estado, os produtos mais vendidos.

- Para a evolução de um número no tempo, com muitos pontos, use o **LineChart**.
- Para a participação de poucas partes num total, use o **DonutChart**.
- Para só o rumo, sem eixos, use o **Sparkline** (ou a **Metric** com `sparkline`).
- Não é uma biblioteca de gráficos: zoom, seleção de intervalo, dois eixos de valor e escala logarítmica ficam de fora.

## Veja também

- [LineChart](https://geminexus.github.io/Reactify/componentes/line-chart.md)
- [DonutChart](https://geminexus.github.io/Reactify/componentes/donut-chart.md)
- [Sparkline](https://geminexus.github.io/Reactify/componentes/sparkline.md)
- [Metric](https://geminexus.github.io/Reactify/componentes/metric.md)
