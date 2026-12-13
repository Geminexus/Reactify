# AppBarNavProps

As props do `<nav>` da fila (`slotProps.nav`), com o `hide` por breakpoint.

```tsx
import type { AppBarNavProps } from "@geminexus/reactify";
```

## Definição

```ts
interface AppBarNavProps extends Omit<ComponentProps<"nav">, "children"> {
  /**
   * Quando a fila some, por CSS. Padrão: `"mobile"` (abaixo do breakpoint de
   * celular, onde a `BottomNav` e a drawer cuidam). Ex.: `{ base: true, lg: false }`.
   */
  hide?: HideValue;
}
```

Tipos do kit citados: [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

## Citado pelos tipos

[AppBarSlotProps](https://geminexus.github.io/Reactify/api/tipos/AppBarSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AppBarNavProps.json](https://geminexus.github.io/Reactify/api/types/AppBarNavProps.json).
