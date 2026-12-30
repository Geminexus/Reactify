# ChartLegendSlotVars

O que o slot `legend` recebe.

```tsx
import type { ChartLegendSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface ChartLegendSlotVars {
  /** As séries (ou as fatias), com a cor e se estão escondidas. */
  entries: readonly LegendEntry[];
  /** Mostra ou esconde a série da chave; `undefined` quando a legenda não alterna. */
  toggle: ((key: string) => void) | undefined;
}
```

Tipos do kit citados: [LegendEntry](https://geminexus.github.io/Reactify/api/tipos/LegendEntry.md).

## Usado em

- [BarChart](https://geminexus.github.io/Reactify/api/BarChart.md): `slots`, `slots.legend`
- [DonutChart](https://geminexus.github.io/Reactify/api/DonutChart.md): `slots`, `slots.legend`
- [LineChart](https://geminexus.github.io/Reactify/api/LineChart.md): `slots`, `slots.legend`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChartLegendSlotVars.json](https://geminexus.github.io/Reactify/api/types/ChartLegendSlotVars.json).
