# MetricTrendSlotVars

Variáveis do slot `trend` da Metric.

```tsx
import type { MetricTrendSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface MetricTrendSlotVars {
  delta: MetricDelta;
  direction: "up" | "down" | "flat";
  tone: "good" | "bad" | "neutral";
  /** A diferença formatada, sem sinal. */
  text: string;
  /**
   * O texto que o leitor de tela ouve ("alta de 12%"). O padrão o põe num
   * `sr-only`; sem `renderDefault`, a leitura fica com o app: use este texto.
   */
  spoken: string;
}
```

Tipos do kit citados: [MetricDelta](https://geminexus.github.io/Reactify/api/tipos/MetricDelta.md).

## Usado em

- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `slots`, `slots.trend`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/MetricTrendSlotVars.json](https://geminexus.github.io/Reactify/api/types/MetricTrendSlotVars.json).
