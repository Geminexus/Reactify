# AppBarMobileMenuProps

As props da gaveta do menu de celular da barra solta (`slotProps.mobileMenu`):
o lado, o cabeçalho e o rodapé (a chamada da página, "Começar agora"), o
desenho dos itens e as classes. O estado de aberta e a navegação são da barra.

```tsx
import type { AppBarMobileMenuProps } from "@geminexus/reactify";
```

## Definição

```ts
type AppBarMobileMenuProps = Pick<
  DrawerProps,
  | "location"
  | "header"
  | "footer"
  | "submenu"
  | "itemRounded"
  | "activeIcon"
  | "backdrop"
  | "label"
  | "className"
  | "classNames"
  | "children"
>;
```

Tipos do kit citados: [DrawerProps](https://geminexus.github.io/Reactify/api/tipos/DrawerProps.md).

## Citado pelos tipos

[AppBarSlotProps](https://geminexus.github.io/Reactify/api/tipos/AppBarSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AppBarMobileMenuProps.json](https://geminexus.github.io/Reactify/api/types/AppBarMobileMenuProps.json).
