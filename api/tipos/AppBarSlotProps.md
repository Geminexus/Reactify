# AppBarSlotProps

As subpeças da AppBar para o `slotProps`: o `<nav>` da navegação em linha.

```tsx
import type { AppBarSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface AppBarSlotProps {
  /** Props nativas do `<nav>` (`aria-label`, `className`) e o `hide` por breakpoint. */
  nav: AppBarNavProps;
}
```

Tipos do kit citados: [AppBarNavProps](https://geminexus.github.io/Reactify/api/tipos/AppBarNavProps.md).

## Usado em

- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `slotProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AppBarSlotProps.json](https://geminexus.github.io/Reactify/api/types/AppBarSlotProps.json).
