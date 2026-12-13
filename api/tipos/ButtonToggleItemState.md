# ButtonToggleItemState

O estado de um item que o `itemProps` recebe.

```tsx
import type { ButtonToggleItemState } from "@geminexus/reactify";
```

## Definição

```ts
interface ButtonToggleItemState {
  /** Escolhido (marcado). */
  pressed: boolean;
  /** Bloqueado (`disabled` do item, com ou sem motivo, ou do grupo). */
  disabled: boolean;
}
```

## Usado em

- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `itemProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ButtonToggleItemState.json](https://geminexus.github.io/Reactify/api/types/ButtonToggleItemState.json).
