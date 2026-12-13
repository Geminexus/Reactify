# ChipGroupItemState

O estado de um chip que o `itemProps` recebe.

```tsx
import type { ChipGroupItemState } from "@geminexus/reactify";
```

## Definição

```ts
interface ChipGroupItemState {
  /** Escolhido (marcado). */
  pressed: boolean;
  /** Bloqueado (`disabled` do item, com ou sem motivo, ou do grupo). */
  disabled: boolean;
}
```

## Usado em

- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `itemProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipGroupItemState.json](https://geminexus.github.io/Reactify/api/types/ChipGroupItemState.json).
