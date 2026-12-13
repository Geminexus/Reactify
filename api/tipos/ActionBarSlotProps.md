# ActionBarSlotProps

As subpeças do kit que a barra desenha, para o `slotProps`. Somam às do kit
(a primária `flat`, as demais `outlined`, o raio aninhado da `bar`) e
vencem os padrões do `Button` e do `ActionMenu`.

```tsx
import type { ActionBarSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ActionBarSlotProps {
  /** O botão da `primaryAction`: `variant`, `color`, `rounded`, `className`, `classNames`. */
  primaryButton: ActionButtonSlotProps;
  /** O botão de cada ação comum à vista: `variant`, `color`, `rounded`, `className`, `classNames`. */
  button: ActionButtonSlotProps;
  /** O menu "Mais ações": `rounded`, `className` (o botão de reticências) e `classNames`. */
  overflowMenu: Pick<ActionMenuProps, "rounded" | "className" | "classNames">;
}
```

Tipos do kit citados: [ActionButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/ActionButtonSlotProps.md), [ActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuProps.md).

## Usado em

- [ActionBar](https://geminexus.github.io/Reactify/api/ActionBar.md): `slotProps`

## Citado pelos tipos

[ActionBarProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionBarSlotProps.json](https://geminexus.github.io/Reactify/api/types/ActionBarSlotProps.json).
