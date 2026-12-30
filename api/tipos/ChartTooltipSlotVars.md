# ChartTooltipSlotVars

O que o slot `tooltip` recebe.

```tsx
import type { ChartTooltipSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface ChartTooltipSlotVars<T> {
  /** O item (a categoria ou a fatia) sob o ponteiro ou o foco. */
  item: T;
  /** O rótulo da categoria. */
  label: string;
  /** As séries visíveis no item, com o valor formatado. */
  rows: readonly TooltipRow[];
}
```

Tipos do kit citados: [TooltipRow](https://geminexus.github.io/Reactify/api/tipos/TooltipRow.md).

## Usado em

- [BarChart](https://geminexus.github.io/Reactify/api/BarChart.md): `slots`, `slots.tooltip`
- [DonutChart](https://geminexus.github.io/Reactify/api/DonutChart.md): `slots`, `slots.tooltip`
- [LineChart](https://geminexus.github.io/Reactify/api/LineChart.md): `slots`, `slots.tooltip`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChartTooltipSlotVars.json](https://geminexus.github.io/Reactify/api/types/ChartTooltipSlotVars.json).
