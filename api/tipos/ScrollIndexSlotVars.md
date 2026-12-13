# ScrollIndexSlotVars

O que os slots do `ScrollIndex` recebem.

```tsx
import type { ScrollIndexSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface ScrollIndexSlotVars {
  /** O chip: o rótulo da seção à vista. */
  chip: { label: string };
  /** Cada rótulo da faixa. */
  item: { label: string; present: boolean; active: boolean };
}
```

## Citado pelos tipos

[ScrollIndexSlots](https://geminexus.github.io/Reactify/api/tipos/ScrollIndexSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ScrollIndexSlotVars.json](https://geminexus.github.io/Reactify/api/types/ScrollIndexSlotVars.json).
