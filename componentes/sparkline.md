# Sparkline

Gráfico pequeno, sem eixos, que mostra a tendência de um número: em linha, área ou barras, na largura do contêiner.

```tsx
import { Sparkline } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `data` (obrigatória) | `readonly number[]` | — | A série, do mais antigo ao mais novo. Valor que não é número finito é pulado. |
| `label` | `string` | — | O que a série mede ("Pedidos nos últimos 7 dias"): o nome que o leitor de tela ouve, seguido do resumo (primeiro, último, mínimo e máximo). Sem ele, o gráfico é decorativo (`aria-hidden`): use quando o número ao lado já diz tudo. |
| `type` | `"line" \| "area" \| "bar"` | `"line"` | O desenho: linha, linha com área preenchida ou barras. Padrão: `"line"`. |
| `color` | `KitColor` | `"primary"` | Um tom do kit ou uma cor CSS. Padrão: `"primary"`. |
| `smooth` | `boolean` | `true` | Linha arredondada entre os pontos (`true`) ou reta. Padrão: `true`. |
| `height` | `number` | `32` | A altura, em px. A largura é a do contêiner. Padrão: 32. |
| `min` | `number` | — | O piso do eixo. Padrão: o menor valor da série (nas barras, o menor entre ele e 0). |
| `max` | `number` | — | O teto do eixo. Padrão: o maior valor da série. |
| `showLast` | `boolean` | `false` | Marca o último ponto com um disco (linha e área). Padrão: `false`. |
| `format` | `NumberFormat` | `"decimal"` | O formato dos números no resumo lido. Padrão: `"decimal"`. |
| `animate` | `boolean` | `true` | A linha se desenha ao aparecer (320 ms, uma vez). Padrão: `true`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<SparklinePart>` | — | Classes por parte (`sparklineParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-type` (`"line" | "area" | "bar"`): O desenho em vigor (`type`).
  - `data-trend` (`"up" | "down" | "flat"`): O último valor comparado ao primeiro.
  - `data-empty`: Menos de dois valores: não há o que desenhar.
- `classNames.chart`
- `classNames.line`
- `classNames.area`
- `classNames.bar`
- `classNames.dot`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [NumberFormat](https://geminexus.github.io/Reactify/api/tipos/NumberFormat.md), [SparklinePart](https://geminexus.github.io/Reactify/api/tipos/SparklinePart.md).

## Anatomia

- `className`: Raiz
- `classNames.chart`: Gráfico
- `classNames.line`: Linha
- `classNames.area`: Área
- `classNames.bar`: Barra
- `classNames.dot`: Último ponto

## Guia

### Props

#### Linha, área e barras

`type` é `"line"`, `"area"`, `"bar"` (padrão `"line"`). A linha mostra o rumo; a área dá peso ao volume; as barras servem a contagens por período, com a última (a de agora) em destaque. A largura é a do contêiner e a altura vem de `height`, em px.

```tsx title="desenhos.tsx"
import { Sparkline, Stack } from "@geminexus/reactify";

import { ordersPerDay } from "./series";

function Shapes() {
  return (
    <Stack gap="lg" className="w-full max-w-xs">
      <Sparkline data={ordersPerDay} label="Pedidos por dia, em linha" />
      <Sparkline data={ordersPerDay} type="area" label="Pedidos por dia, em área" />
      <Sparkline data={ordersPerDay} type="bar" label="Pedidos por dia, em barras" />
    </Stack>
  );
}
```

```ts title="series.ts"
// Pedidos por dia nas duas últimas semanas, do mais antigo ao mais novo.
export const ordersPerDay = [18, 22, 19, 27, 24, 31, 29, 26, 34, 38, 33, 41, 39, 46];

// Devoluções por dia no mesmo período: caem, o que é bom.
export const returnsPerDay = [9, 8, 9, 7, 8, 6, 6, 7, 5, 4, 5, 3, 4, 2];

// Ticket médio por semana, em reais.
export const averageTicket = [170, 176, 171, 180, 178, 184, 182.4];

export interface ProductSales {
  sku: string;
  name: string;
  /** Unidades vendidas por semana, nas últimas oito. */
  weekly: number[];
  /** Unidades vendidas na semana mais recente (o último valor de `weekly`). */
  lastWeek: number;
}

export const productSales: ProductSales[] = [
  {
    sku: "CAD-200",
    name: "Caderno universitário 200 folhas",
    weekly: [42, 48, 51, 47, 60, 66, 71, 78],
    lastWeek: 78,
  },
  {
    sku: "CAN-012",
    name: "Caneta esferográfica azul (cx. 12)",
    weekly: [90, 84, 88, 80, 76, 79, 70, 64],
    lastWeek: 64,
  },
  {
    sku: "AGE-026",
    name: "Agenda 2026 capa dura",
    weekly: [12, 14, 13, 13, 14, 12, 13, 13],
    lastWeek: 13,
  },
  {
    sku: "PAP-A4",
    name: "Papel sulfite A4 (resma)",
    weekly: [120, 132, 128, 140, 151, 149, 160, 172],
    lastWeek: 172,
  },
];
```

#### Cor e último ponto

`color` é um tom do kit ou uma cor CSS: use o tom pelo significado (alta boa em `success`, atenção em `warning`), não para enfeitar. `showLast` marca o valor mais novo com um disco, na linha e na área.

```tsx title="cor-e-ultimo-ponto.tsx"
import { Sparkline, Stack } from "@geminexus/reactify";

import { ordersPerDay, returnsPerDay } from "./series";

function ColorAndLastPoint() {
  return (
    <Stack gap="lg" className="w-full max-w-xs">
      {/* A alta de pedidos é boa: verde, com o disco no valor de hoje. */}
      <Sparkline
        data={ordersPerDay}
        type="area"
        color="success"
        showLast
        height={48}
        label="Pedidos por dia"
      />
      <Sparkline data={returnsPerDay} color="warning" showLast label="Devoluções por dia" />
    </Stack>
  );
}
```

```ts title="series.ts"
// Pedidos por dia nas duas últimas semanas, do mais antigo ao mais novo.
export const ordersPerDay = [18, 22, 19, 27, 24, 31, 29, 26, 34, 38, 33, 41, 39, 46];

// Devoluções por dia no mesmo período: caem, o que é bom.
export const returnsPerDay = [9, 8, 9, 7, 8, 6, 6, 7, 5, 4, 5, 3, 4, 2];

// Ticket médio por semana, em reais.
export const averageTicket = [170, 176, 171, 180, 178, 184, 182.4];

export interface ProductSales {
  sku: string;
  name: string;
  /** Unidades vendidas por semana, nas últimas oito. */
  weekly: number[];
  /** Unidades vendidas na semana mais recente (o último valor de `weekly`). */
  lastWeek: number;
}

export const productSales: ProductSales[] = [
  {
    sku: "CAD-200",
    name: "Caderno universitário 200 folhas",
    weekly: [42, 48, 51, 47, 60, 66, 71, 78],
    lastWeek: 78,
  },
  {
    sku: "CAN-012",
    name: "Caneta esferográfica azul (cx. 12)",
    weekly: [90, 84, 88, 80, 76, 79, 70, 64],
    lastWeek: 64,
  },
  {
    sku: "AGE-026",
    name: "Agenda 2026 capa dura",
    weekly: [12, 14, 13, 13, 14, 12, 13, 13],
    lastWeek: 13,
  },
  {
    sku: "PAP-A4",
    name: "Papel sulfite A4 (resma)",
    weekly: [120, 132, 128, 140, 151, 149, 160, 172],
    lastWeek: 172,
  },
];
```

#### O eixo

Sem `min` e `max`, o eixo vai do menor ao maior valor da série, o que amplia a variação (nas barras, o piso é o zero). Quando a escala tem limites conhecidos, como uma porcentagem, passe os dois: o desenho deixa de exagerar.

```tsx title="eixo.tsx"
import { Sparkline, Stack } from "@geminexus/reactify";

// Ocupação do depósito, em porcentagem: varia pouco, perto do teto.
const occupancy = [82, 84, 83, 86, 85, 88, 87];

function Axis() {
  return (
    <Stack gap="lg" className="w-full max-w-xs">
      {/* Sem `min` e `max`, o eixo vai do menor ao maior valor: a variação parece grande. */}
      <Sparkline data={occupancy} label="Ocupação do depósito, eixo da série" />
      {/* De 0 a 100, o desenho mostra a ocupação como ela é: alta e estável. */}
      <Sparkline
        data={occupancy}
        min={0}
        max={100}
        format="integer"
        label="Ocupação do depósito, de 0 a 100"
      />
    </Stack>
  );
}
```

### Exemplos

#### Painel de vendas

A `Metric` desenha a série sozinha com `sparkline`, na cor da variação: verde na direção boa (`delta.goodWhen`), vermelho na ruim e a primária sem ela. `size="lg"` dá o número de destaque.

```tsx title="painel-de-vendas.tsx"
import { Card, Metric, Row, Col } from "@geminexus/reactify";

import { averageTicket, ordersPerDay, returnsPerDay } from "./series";

function SalesPanel() {
  return (
    <Row gap="md">
      <Col cols={12} md={4}>
        <Card variant="outlined">
          <Metric
            size="lg"
            label="Pedidos hoje"
            value={46}
            delta={{ value: 0.18, format: "percent", label: "vs. ontem", goodWhen: "up" }}
            sparkline={ordersPerDay}
          />
        </Card>
      </Col>
      <Col cols={12} md={4}>
        <Card variant="outlined">
          <Metric
            size="lg"
            label="Devoluções hoje"
            value={2}
            delta={{ value: -2, label: "vs. ontem", goodWhen: "down" }}
            sparkline={returnsPerDay}
          />
        </Card>
      </Col>
      <Col cols={12} md={4}>
        <Card variant="outlined">
          <Metric
            size="lg"
            label="Ticket médio"
            value={182.4}
            format="currency"
            sparkline={averageTicket}
          />
        </Card>
      </Col>
    </Row>
  );
}
```

```ts title="series.ts"
// Pedidos por dia nas duas últimas semanas, do mais antigo ao mais novo.
export const ordersPerDay = [18, 22, 19, 27, 24, 31, 29, 26, 34, 38, 33, 41, 39, 46];

// Devoluções por dia no mesmo período: caem, o que é bom.
export const returnsPerDay = [9, 8, 9, 7, 8, 6, 6, 7, 5, 4, 5, 3, 4, 2];

// Ticket médio por semana, em reais.
export const averageTicket = [170, 176, 171, 180, 178, 184, 182.4];

export interface ProductSales {
  sku: string;
  name: string;
  /** Unidades vendidas por semana, nas últimas oito. */
  weekly: number[];
  /** Unidades vendidas na semana mais recente (o último valor de `weekly`). */
  lastWeek: number;
}

export const productSales: ProductSales[] = [
  {
    sku: "CAD-200",
    name: "Caderno universitário 200 folhas",
    weekly: [42, 48, 51, 47, 60, 66, 71, 78],
    lastWeek: 78,
  },
  {
    sku: "CAN-012",
    name: "Caneta esferográfica azul (cx. 12)",
    weekly: [90, 84, 88, 80, 76, 79, 70, 64],
    lastWeek: 64,
  },
  {
    sku: "AGE-026",
    name: "Agenda 2026 capa dura",
    weekly: [12, 14, 13, 13, 14, 12, 13, 13],
    lastWeek: 13,
  },
  {
    sku: "PAP-A4",
    name: "Papel sulfite A4 (resma)",
    weekly: [120, 132, 128, 140, 151, 149, 160, 172],
    lastWeek: 172,
  },
];
```

#### Vendas por produto

Numa coluna `custom` da `DataTable`, um gráfico de 24px por linha compara o rumo dos produtos de relance. Cada um leva o `label` com o nome do produto.

```tsx title="vendas-por-produto.tsx"
import { DataTable, Sparkline, type ColumnConfig } from "@geminexus/reactify";

import { productSales, type ProductSales } from "./series";

const columns: ColumnConfig<ProductSales>[] = [
  { id: "name", header: "Produto", priority: 1 },
  {
    id: "weekly",
    header: "Últimas 8 semanas",
    type: "custom",
    priority: 2,
    cell: (row) => (
      <Sparkline
        data={row.weekly}
        height={24}
        className="w-28"
        label={`Vendas semanais de ${row.name}`}
        format="integer"
      />
    ),
  },
  { id: "lastWeek", header: "Na semana", type: "number", priority: 1 },
];

function SalesByProduct() {
  return <DataTable items={productSales} columns={columns} getItemId={(row) => row.sku} />;
}
```

```ts title="series.ts"
// Pedidos por dia nas duas últimas semanas, do mais antigo ao mais novo.
export const ordersPerDay = [18, 22, 19, 27, 24, 31, 29, 26, 34, 38, 33, 41, 39, 46];

// Devoluções por dia no mesmo período: caem, o que é bom.
export const returnsPerDay = [9, 8, 9, 7, 8, 6, 6, 7, 5, 4, 5, 3, 4, 2];

// Ticket médio por semana, em reais.
export const averageTicket = [170, 176, 171, 180, 178, 184, 182.4];

export interface ProductSales {
  sku: string;
  name: string;
  /** Unidades vendidas por semana, nas últimas oito. */
  weekly: number[];
  /** Unidades vendidas na semana mais recente (o último valor de `weekly`). */
  lastWeek: number;
}

export const productSales: ProductSales[] = [
  {
    sku: "CAD-200",
    name: "Caderno universitário 200 folhas",
    weekly: [42, 48, 51, 47, 60, 66, 71, 78],
    lastWeek: 78,
  },
  {
    sku: "CAN-012",
    name: "Caneta esferográfica azul (cx. 12)",
    weekly: [90, 84, 88, 80, 76, 79, 70, 64],
    lastWeek: 64,
  },
  {
    sku: "AGE-026",
    name: "Agenda 2026 capa dura",
    weekly: [12, 14, 13, 13, 14, 12, 13, 13],
    lastWeek: 13,
  },
  {
    sku: "PAP-A4",
    name: "Papel sulfite A4 (resma)",
    weekly: [120, 132, 128, 140, 151, 149, 160, 172],
    lastWeek: 172,
  },
];
```

## Acessibilidade

- Com `label`, a peça é uma imagem (`role="img"`) cujo nome é o rótulo seguido do resumo da série: primeiro e último valor, mínimo e máximo, no `format` pedido.
- Sem `label`, é decorativa (`aria-hidden`): use assim só quando o número e a variação ao lado já dizem o essencial, como na `Metric`.
- A cor nunca é o único sinal: a tendência está no desenho, e o resumo lido traz os valores.
- No movimento reduzido, a linha já nasce desenhada.

## Quando usar e quando não usar

Use para mostrar o rumo de um número num espaço pequeno: ao lado de uma métrica, numa célula de tabela, num cartão.

- Não tem eixos, legenda nem dica por ponto: para ler valores exatos, use uma tabela ou um gráfico completo.
- Para o andamento de uma tarefa, use o **Progress**.
- Para o número com a variação, use a **Metric** com `sparkline`.

## Veja também

- [Metric](https://geminexus.github.io/Reactify/componentes/metric.md)
- [Progress](https://geminexus.github.io/Reactify/componentes/progress.md)
- [DataTable](https://geminexus.github.io/Reactify/componentes/data-table.md)
