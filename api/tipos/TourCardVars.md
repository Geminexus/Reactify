# TourCardVars

O que o slot `card` recebe: o passo, a posição e o que anda pelo passeio.

```tsx
import type { TourCardVars } from "@geminexus/reactify";
```

## Definição

```ts
interface TourCardVars {
  step: TourStep;
  /** A posição do passo, de 0. */
  index: number;
  /** Quantos passos o passeio tem. */
  count: number;
  isFirst: boolean;
  isLast: boolean;
  /** Vai ao passo anterior; no primeiro, não faz nada. */
  previous: () => void;
  /** Vai ao passo seguinte; no último, conclui. */
  next: () => void;
  /** Vai a um passo pela posição. */
  goTo: (index: number) => void;
  /** Fecha sem concluir (`onSkip`). */
  skip: () => void;
  /** Fecha concluindo (`onFinish`). */
  finish: () => void;
}
```

Tipos do kit citados: [TourStep](https://geminexus.github.io/Reactify/api/tipos/TourStep.md).

## Usado em

- [Tour](https://geminexus.github.io/Reactify/api/Tour.md): `slots`, `slots.card`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TourCardVars.json](https://geminexus.github.io/Reactify/api/types/TourCardVars.json).
