# NumberFormat

Como um número aparece: inteiro com milhar, decimal (até 2 casas), porcentagem
(recebe a fração: `0.125` vira "12,5%"), dinheiro na moeda dada, duração em
milissegundos ou contagem compacta ("48,2 mil"). Sempre com algarismos
tabulares.

```tsx
import type { NumberFormat } from "@geminexus/reactify";
```

## Definição

```ts
type NumberFormat = "integer" | "decimal" | "percent" | "currency" | "duration" | "compact";
```

## Usado em

- [BarChart](https://geminexus.github.io/Reactify/api/BarChart.md): `tickFormat`, `format`
- [DonutChart](https://geminexus.github.io/Reactify/api/DonutChart.md): `format`
- [LineChart](https://geminexus.github.io/Reactify/api/LineChart.md): `tickFormat`, `format`
- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `format`
- [Sparkline](https://geminexus.github.io/Reactify/api/Sparkline.md): `format`

## Citado pelos tipos

[ColumnConfig](https://geminexus.github.io/Reactify/api/tipos/ColumnConfig.md), [MetricDelta](https://geminexus.github.io/Reactify/api/tipos/MetricDelta.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NumberFormat.json](https://geminexus.github.io/Reactify/api/types/NumberFormat.json).
