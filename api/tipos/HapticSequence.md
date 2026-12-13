# HapticSequence

Uma vibração no formato da Vibration API: milissegundos de uma vibração só
(`20`) ou uma série que alterna vibração e pausa (`[30, 40, 30]`: vibra 30,
para 40, vibra 30).

```tsx
import type { HapticSequence } from "@geminexus/reactify";
```

## Definição

```ts
type HapticSequence = number | readonly number[];
```

## Citado pelos tipos

[HapticPattern](https://geminexus.github.io/Reactify/api/tipos/HapticPattern.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/HapticSequence.json](https://geminexus.github.io/Reactify/api/types/HapticSequence.json).
