# MetricDelta

```tsx
import type { MetricDelta } from "@geminexus/reactify";
```

## Definição

```ts
interface MetricDelta {
  /** Diferença em relação ao período de comparação, no `format` da variação. */
  value: number;
  /** Período de comparação ("vs. semana anterior"). */
  label?: string;
  /**
   * Qual direção é boa. Tempo de atendimento e devoluções melhoram para baixo
   * (`down`); pedidos e receita, para cima (`up`). Sem ela, a variação fica
   * neutra.
   */
  goodWhen?: "up" | "down";
  /**
   * Formato da variação; padrão, o da métrica. Receita em `currency` com a
   * variação em `percent` (`value: 0.12` vira "+12%").
   */
  format?: NumberFormat;
  /**
   * Casas fixas da variação (`decimal` e `percent`). Padrão: as da métrica,
   * quando a variação usa o formato dela; com `format` próprio, as do formato.
   */
  fractionDigits?: number;
}
```

Tipos do kit citados: [NumberFormat](https://geminexus.github.io/Reactify/api/tipos/NumberFormat.md).

## Usado em

- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `delta`

## Citado pelos tipos

[MetricTrendSlotVars](https://geminexus.github.io/Reactify/api/tipos/MetricTrendSlotVars.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/MetricDelta.json](https://geminexus.github.io/Reactify/api/types/MetricDelta.json).
