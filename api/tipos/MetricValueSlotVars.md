# MetricValueSlotVars

Variáveis do slot `value` da Metric.

```tsx
import type { MetricValueSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface MetricValueSlotVars {
  /** O valor recebido. */
  value: number | null | undefined;
  /** O valor formatado; `undefined` quando a métrica o mostra como "—". */
  text: string | undefined;
}
```

## Usado em

- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `slots`, `slots.value`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/MetricValueSlotVars.json](https://geminexus.github.io/Reactify/api/types/MetricValueSlotVars.json).
