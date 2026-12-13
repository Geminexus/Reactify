# ActionButtonSlotProps

As props do botão de uma ação que a peça deixa trocar (`slotProps` da
`ActionBar`): estilo, cor, raio e classes.

```tsx
import type { ActionButtonSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
type ActionButtonSlotProps = Pick<
  ButtonProps,
  "variant" | "color" | "rounded" | "className" | "classNames"
>;
```

Tipos do kit citados: [ButtonProps](https://geminexus.github.io/Reactify/api/tipos/ButtonProps.md).

## Citado pelos tipos

[ActionBarSlotProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarSlotProps.md), [EmptyStateSlotProps](https://geminexus.github.io/Reactify/api/tipos/EmptyStateSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionButtonSlotProps.json](https://geminexus.github.io/Reactify/api/types/ActionButtonSlotProps.json).
