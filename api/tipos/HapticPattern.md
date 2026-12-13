# HapticPattern

O que o `haptic` aceita: um nome (do kit ou acrescentado em
`KitDefaults.Haptics.patterns`) ou a vibração crua (`HapticSequence`).

```tsx
import type { HapticPattern } from "@geminexus/reactify";
```

## Definição

```ts
type HapticPattern = HapticName | (string & {}) | HapticSequence;
```

Tipos do kit citados: [HapticName](https://geminexus.github.io/Reactify/api/tipos/HapticName.md), [HapticSequence](https://geminexus.github.io/Reactify/api/tipos/HapticSequence.md).

## Citado pelos tipos

[ButtonFeedback](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedback.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/HapticPattern.json](https://geminexus.github.io/Reactify/api/types/HapticPattern.json).
