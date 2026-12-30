# DrawerClassNames

As `classNames` da Drawer: texto nas partes próprias e, nas da lista de
navegação, texto ou função do estado do item (`NavListClassState`).

```tsx
import type { DrawerClassNames } from "@geminexus/reactify";
```

## Definição

```ts
type DrawerClassNames = ClassNames<Exclude<DrawerPart, NavListPart>> &
  ClassNames<NavListPart, NavListClassState>;
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DrawerPart](https://geminexus.github.io/Reactify/api/tipos/DrawerPart.md), [NavListClassState](https://geminexus.github.io/Reactify/api/tipos/NavListClassState.md), [NavListPart](https://geminexus.github.io/Reactify/api/tipos/NavListPart.md).

## Usado em

- [Drawer](https://geminexus.github.io/Reactify/api/Drawer.md): `classNames`

## Citado pelos tipos

[DrawerProps](https://geminexus.github.io/Reactify/api/tipos/DrawerProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DrawerClassNames.json](https://geminexus.github.io/Reactify/api/types/DrawerClassNames.json).
