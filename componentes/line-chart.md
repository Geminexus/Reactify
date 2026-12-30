# LineChart

Gráfico de linha para o painel: a evolução de um ou mais números no tempo, em linha ou área, com eixo formatado, legenda, dica e a tabela de dados para o leitor de tela.

```tsx
import { LineChart } from "@geminexus/reactify";
```

## API

### Props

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

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: T) => void` | Chamado ao clicar numa categoria, ou com Enter nela pelo teclado. |

### Slots

- `slots.tooltip`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChartTooltipSlotVars<T>>`
- `slots.legend`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChartLegendSlotVars>`

### Partes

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

## Anatomia

- `className`: Raiz
- `classNames.plot`: Área do desenho
- `classNames.grid`: Linha de grade
- `classNames.axis`: Linha de base
- `classNames.axisLabel`: Texto do eixo
- `classNames.line`: Linha
- `classNames.area`: Área
- `classNames.dot`: Ponto
- `classNames.legend`: Legenda
- `classNames.legendItem`: Item da legenda
- `classNames.tooltip`: Dica
- `classNames.table`: Tabela de dados
- `classNames.empty`: Vazio

## Guia

### Props

#### Uma série

O mínimo é `label` e `items`: cada item traz o `label` do ponto no eixo e o `value`. Com o dado do app, `getItemLabel` e `getItemValue` dizem de onde saem. Sem `min`, o eixo começa perto do menor valor, o que mostra melhor a variação; passe `min={0}` quando a distância até o zero importa. Os rótulos do eixo que não cabem somem de n em n, em vez de se sobrepor.

```tsx title="pedidos-por-semana.tsx"
import { LineChart } from "@geminexus/reactify";

import { weeks } from "./dados";

function OrdersPerWeek() {
  return (
    <div className="w-full max-w-2xl">
      {/* Uma série só: o valor sai de `getItemValue`. Passe o ponteiro, ou
          entre com Tab e use as setas, para ler cada semana. */}
      <LineChart
        label="Pedidos por semana"
        items={weeks}
        getItemValue={(week) => week.pedidos}
        valueLabel="Pedidos"
        categoryLabel="Semana"
      />
    </div>
  );
}
```

```ts title="dados.ts"
/** Pedidos recebidos e entregues em cada semana do trimestre. */
export interface WeekOrders {
  label: string;
  pedidos: number;
  entregas: number;
}

export const weeks: WeekOrders[] = [
  { label: "Sem 1", pedidos: 128, entregas: 119 },
  { label: "Sem 2", pedidos: 142, entregas: 131 },
  { label: "Sem 3", pedidos: 136, entregas: 140 },
  { label: "Sem 4", pedidos: 164, entregas: 149 },
  { label: "Sem 5", pedidos: 158, entregas: 162 },
  { label: "Sem 6", pedidos: 171, entregas: 160 },
  { label: "Sem 7", pedidos: 189, entregas: 174 },
  { label: "Sem 8", pedidos: 182, entregas: 185 },
  { label: "Sem 9", pedidos: 204, entregas: 191 },
  { label: "Sem 10", pedidos: 197, entregas: 201 },
  { label: "Sem 11", pedidos: 221, entregas: 208 },
  { label: "Sem 12", pedidos: 236, entregas: 219 },
];

/** Receita e despesa da loja em cada mês do ano, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const year: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
  { label: "Jul", receita: 53_800, despesa: 36_900 },
  { label: "Ago", receita: 56_200, despesa: 37_400 },
  { label: "Set", receita: 54_600, despesa: 38_800 },
  { label: "Out", receita: 59_100, despesa: 39_200 },
  { label: "Nov", receita: 66_400, despesa: 43_700 },
  { label: "Dez", receita: 72_900, despesa: 47_100 },
];

/** O estoque do café contado a cada dia; nos dias sem contagem, não há valor. */
export const stockCount: { label: string; value: number | null }[] = [
  { label: "02/03", value: 312 },
  { label: "03/03", value: 287 },
  { label: "04/03", value: 261 },
  { label: "05/03", value: null },
  { label: "06/03", value: null },
  { label: "07/03", value: 198 },
  { label: "08/03", value: 174 },
  { label: "09/03", value: 420 },
  { label: "10/03", value: 396 },
];
```

#### Área e várias séries

`type="area"` preenche da linha até a base e faz o eixo partir do zero: dá peso ao volume. `series` lista as séries (a `key` é o campo do item com o valor), cada uma com a cor de um tom do kit ou uma cor CSS; sem `color`, vale a paleta do kit. `format` vale na dica e na tabela e `tickFormat`, no eixo. A legenda mostra e esconde cada série no clique.

```tsx title="receita-e-despesa.tsx"
import { LineChart } from "@geminexus/reactify";

import { year } from "./dados";

function RevenueAndExpenses() {
  return (
    <div className="w-full max-w-2xl">
      {/* `type="area"` preenche até a base (o eixo parte do zero) e dá peso
          ao volume. A legenda mostra e esconde cada série. */}
      <LineChart
        label="Receita e despesa por mês"
        type="area"
        items={year}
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
/** Pedidos recebidos e entregues em cada semana do trimestre. */
export interface WeekOrders {
  label: string;
  pedidos: number;
  entregas: number;
}

export const weeks: WeekOrders[] = [
  { label: "Sem 1", pedidos: 128, entregas: 119 },
  { label: "Sem 2", pedidos: 142, entregas: 131 },
  { label: "Sem 3", pedidos: 136, entregas: 140 },
  { label: "Sem 4", pedidos: 164, entregas: 149 },
  { label: "Sem 5", pedidos: 158, entregas: 162 },
  { label: "Sem 6", pedidos: 171, entregas: 160 },
  { label: "Sem 7", pedidos: 189, entregas: 174 },
  { label: "Sem 8", pedidos: 182, entregas: 185 },
  { label: "Sem 9", pedidos: 204, entregas: 191 },
  { label: "Sem 10", pedidos: 197, entregas: 201 },
  { label: "Sem 11", pedidos: 221, entregas: 208 },
  { label: "Sem 12", pedidos: 236, entregas: 219 },
];

/** Receita e despesa da loja em cada mês do ano, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const year: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
  { label: "Jul", receita: 53_800, despesa: 36_900 },
  { label: "Ago", receita: 56_200, despesa: 37_400 },
  { label: "Set", receita: 54_600, despesa: 38_800 },
  { label: "Out", receita: 59_100, despesa: 39_200 },
  { label: "Nov", receita: 66_400, despesa: 43_700 },
  { label: "Dez", receita: 72_900, despesa: 47_100 },
];

/** O estoque do café contado a cada dia; nos dias sem contagem, não há valor. */
export const stockCount: { label: string; value: number | null }[] = [
  { label: "02/03", value: 312 },
  { label: "03/03", value: 287 },
  { label: "04/03", value: 261 },
  { label: "05/03", value: null },
  { label: "06/03", value: null },
  { label: "07/03", value: 198 },
  { label: "08/03", value: 174 },
  { label: "09/03", value: 420 },
  { label: "10/03", value: 396 },
];
```

#### Valor ausente, pontos e linha reta

O item sem valor (`null`) abre um buraco: a linha não liga os dois vizinhos por cima de um dado que não existe, e a tabela diz “Sem valor”. `dots` marca cada ponto (sem ela, só o ativo aparece), e `smooth={false}` troca a curva por retas, para não sugerir valor entre duas medidas.

```tsx title="dias-sem-contagem.tsx"
import { LineChart } from "@geminexus/reactify";

import { stockCount } from "./dados";

function StockCount() {
  return (
    <div className="w-full max-w-2xl">
      {/* Nos dias sem contagem (`value: null`), a linha abre um buraco em vez
          de ligar os vizinhos. `dots` marca cada contagem, e a linha reta
          (`smooth={false}`) não sugere valor entre elas. */}
      <LineChart
        label="Estoque de café contado por dia, em pacotes"
        items={stockCount}
        dots
        smooth={false}
        color="progress"
        min={0}
        valueLabel="Pacotes"
        categoryLabel="Dia"
      />
    </div>
  );
}
```

```ts title="dados.ts"
/** Pedidos recebidos e entregues em cada semana do trimestre. */
export interface WeekOrders {
  label: string;
  pedidos: number;
  entregas: number;
}

export const weeks: WeekOrders[] = [
  { label: "Sem 1", pedidos: 128, entregas: 119 },
  { label: "Sem 2", pedidos: 142, entregas: 131 },
  { label: "Sem 3", pedidos: 136, entregas: 140 },
  { label: "Sem 4", pedidos: 164, entregas: 149 },
  { label: "Sem 5", pedidos: 158, entregas: 162 },
  { label: "Sem 6", pedidos: 171, entregas: 160 },
  { label: "Sem 7", pedidos: 189, entregas: 174 },
  { label: "Sem 8", pedidos: 182, entregas: 185 },
  { label: "Sem 9", pedidos: 204, entregas: 191 },
  { label: "Sem 10", pedidos: 197, entregas: 201 },
  { label: "Sem 11", pedidos: 221, entregas: 208 },
  { label: "Sem 12", pedidos: 236, entregas: 219 },
];

/** Receita e despesa da loja em cada mês do ano, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const year: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
  { label: "Jul", receita: 53_800, despesa: 36_900 },
  { label: "Ago", receita: 56_200, despesa: 37_400 },
  { label: "Set", receita: 54_600, despesa: 38_800 },
  { label: "Out", receita: 59_100, despesa: 39_200 },
  { label: "Nov", receita: 66_400, despesa: 43_700 },
  { label: "Dez", receita: 72_900, despesa: 47_100 },
];

/** O estoque do café contado a cada dia; nos dias sem contagem, não há valor. */
export const stockCount: { label: string; value: number | null }[] = [
  { label: "02/03", value: 312 },
  { label: "03/03", value: 287 },
  { label: "04/03", value: 261 },
  { label: "05/03", value: null },
  { label: "06/03", value: null },
  { label: "07/03", value: 198 },
  { label: "08/03", value: 174 },
  { label: "09/03", value: 420 },
  { label: "10/03", value: 396 },
];
```

#### Carregando, vazio e a tabela

`loading` troca o desenho por um esqueleto da mesma altura, numa região que anuncia o carregamento. Sem itens (ou sem nenhum valor), aparece o `empty`. A tabela de dados existe sempre para o leitor de tela; `showTable` a põe à vista.

```tsx title="estados.tsx"
import { ButtonToggle, LineChart, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { weeks } from "./dados";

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
      <LineChart
        label="Pedidos por semana"
        loading={current === "carregando"}
        items={current === "vazio" ? [] : weeks.slice(0, 6)}
        getItemValue={(week) => week.pedidos}
        empty="Nenhum pedido neste período."
        showTable={current === "tabela"}
        valueLabel="Pedidos"
        categoryLabel="Semana"
      />
    </Stack>
  );
}
```

```ts title="dados.ts"
/** Pedidos recebidos e entregues em cada semana do trimestre. */
export interface WeekOrders {
  label: string;
  pedidos: number;
  entregas: number;
}

export const weeks: WeekOrders[] = [
  { label: "Sem 1", pedidos: 128, entregas: 119 },
  { label: "Sem 2", pedidos: 142, entregas: 131 },
  { label: "Sem 3", pedidos: 136, entregas: 140 },
  { label: "Sem 4", pedidos: 164, entregas: 149 },
  { label: "Sem 5", pedidos: 158, entregas: 162 },
  { label: "Sem 6", pedidos: 171, entregas: 160 },
  { label: "Sem 7", pedidos: 189, entregas: 174 },
  { label: "Sem 8", pedidos: 182, entregas: 185 },
  { label: "Sem 9", pedidos: 204, entregas: 191 },
  { label: "Sem 10", pedidos: 197, entregas: 201 },
  { label: "Sem 11", pedidos: 221, entregas: 208 },
  { label: "Sem 12", pedidos: 236, entregas: 219 },
];

/** Receita e despesa da loja em cada mês do ano, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const year: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
  { label: "Jul", receita: 53_800, despesa: 36_900 },
  { label: "Ago", receita: 56_200, despesa: 37_400 },
  { label: "Set", receita: 54_600, despesa: 38_800 },
  { label: "Out", receita: 59_100, despesa: 39_200 },
  { label: "Nov", receita: 66_400, despesa: 43_700 },
  { label: "Dez", receita: 72_900, despesa: 47_100 },
];

/** O estoque do café contado a cada dia; nos dias sem contagem, não há valor. */
export const stockCount: { label: string; value: number | null }[] = [
  { label: "02/03", value: 312 },
  { label: "03/03", value: 287 },
  { label: "04/03", value: 261 },
  { label: "05/03", value: null },
  { label: "06/03", value: null },
  { label: "07/03", value: 198 },
  { label: "08/03", value: 174 },
  { label: "09/03", value: 420 },
  { label: "10/03", value: 396 },
];
```

### Exemplos

#### No painel, ao lado da métrica

Dentro de um `Card`, com a `Metric` da semana ao lado. O gráfico segue a largura do cartão: abaixo de `md` (768px), os dois cartões empilham e parte dos rótulos do eixo some para os outros caberem.

```tsx title="no-painel.tsx"
import { Card, Col, LineChart, Metric, Row } from "@geminexus/reactify";

import { weeks } from "./dados";

function OrdersPanel() {
  const last = weeks[weeks.length - 1];
  const previous = weeks[weeks.length - 2];
  return (
    <Row gap="md">
      <Col cols={12} md={4}>
        <Card variant="outlined" className="h-full">
          <Metric
            size="lg"
            label="Pedidos na semana"
            value={last.pedidos}
            delta={{
              value: last.pedidos - previous.pedidos,
              label: "vs. semana anterior",
              goodWhen: "up",
            }}
          />
        </Card>
      </Col>
      <Col cols={12} md={8}>
        <Card variant="outlined" title="Pedidos e entregas" subtitle="Últimas 12 semanas">
          <LineChart
            label="Pedidos e entregas por semana"
            height={200}
            items={weeks}
            series={[
              { key: "pedidos", label: "Pedidos" },
              { key: "entregas", label: "Entregas", color: "success" },
            ]}
            categoryLabel="Semana"
          />
        </Card>
      </Col>
    </Row>
  );
}
```

```ts title="dados.ts"
/** Pedidos recebidos e entregues em cada semana do trimestre. */
export interface WeekOrders {
  label: string;
  pedidos: number;
  entregas: number;
}

export const weeks: WeekOrders[] = [
  { label: "Sem 1", pedidos: 128, entregas: 119 },
  { label: "Sem 2", pedidos: 142, entregas: 131 },
  { label: "Sem 3", pedidos: 136, entregas: 140 },
  { label: "Sem 4", pedidos: 164, entregas: 149 },
  { label: "Sem 5", pedidos: 158, entregas: 162 },
  { label: "Sem 6", pedidos: 171, entregas: 160 },
  { label: "Sem 7", pedidos: 189, entregas: 174 },
  { label: "Sem 8", pedidos: 182, entregas: 185 },
  { label: "Sem 9", pedidos: 204, entregas: 191 },
  { label: "Sem 10", pedidos: 197, entregas: 201 },
  { label: "Sem 11", pedidos: 221, entregas: 208 },
  { label: "Sem 12", pedidos: 236, entregas: 219 },
];

/** Receita e despesa da loja em cada mês do ano, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const year: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
  { label: "Jul", receita: 53_800, despesa: 36_900 },
  { label: "Ago", receita: 56_200, despesa: 37_400 },
  { label: "Set", receita: 54_600, despesa: 38_800 },
  { label: "Out", receita: 59_100, despesa: 39_200 },
  { label: "Nov", receita: 66_400, despesa: 43_700 },
  { label: "Dez", receita: 72_900, despesa: 47_100 },
];

/** O estoque do café contado a cada dia; nos dias sem contagem, não há valor. */
export const stockCount: { label: string; value: number | null }[] = [
  { label: "02/03", value: 312 },
  { label: "03/03", value: 287 },
  { label: "04/03", value: 261 },
  { label: "05/03", value: null },
  { label: "06/03", value: null },
  { label: "07/03", value: 198 },
  { label: "08/03", value: 174 },
  { label: "09/03", value: 420 },
  { label: "10/03", value: 396 },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Chega à área do desenho (uma parada só) e aos itens da legenda. |
| `→` `↓` | Vai ao próximo ponto; a dica aparece e os valores são anunciados. |
| `←` `↑` | Volta ao ponto anterior. |
| `Home` `End` | Vai ao primeiro e ao último ponto. |
| `Enter` `Espaço` | Ativa o ponto (`onItemClick` ou `itemHref`). |
| `Esc` | Tira a dica. |

- A raiz é um grupo com o nome do `label`; a área do desenho é uma imagem com o mesmo nome e a instrução das setas.
- A tabela de dados traz cada ponto e o valor de cada série, formatados: é o equivalente do gráfico para o leitor de tela. `showTable` a mostra para todos.
- A cor nunca é o único sinal: a legenda nomeia cada série, a escondida fica riscada e a dica repete o nome ao lado do valor.
- No movimento reduzido, a linha já nasce desenhada.

## Quando usar e quando não usar

Use para mostrar como um número evolui no tempo: pedidos por semana, receita por mês, estoque por dia.

- Para comparar categorias sem ordem no tempo, use o **BarChart**.
- Para a participação num total, use o **DonutChart**.
- Para só o rumo, sem eixos, use o **Sparkline**.
- Não é uma biblioteca de gráficos: zoom, seleção de intervalo, dois eixos de valor e escala logarítmica ficam de fora.

## Veja também

- [BarChart](https://geminexus.github.io/Reactify/componentes/bar-chart.md)
- [DonutChart](https://geminexus.github.io/Reactify/componentes/donut-chart.md)
- [Sparkline](https://geminexus.github.io/Reactify/componentes/sparkline.md)
- [Metric](https://geminexus.github.io/Reactify/componentes/metric.md)
