# NavItemPropsFn

Props do elemento interativo de cada item (o link, o botão do grupo ou da
ação, o item do flyout): pré-carregar a rota no hover, marcar para teste.
O kit vence nos atributos que ele mesmo põe (`aria-current`, `aria-disabled`,
`role`, `tabIndex`, `data-active`, `data-disabled`; `aria-current`,
`data-active` e `data-disabled` nunca vêm do app); `className` e `style`
somam; os eventos encadeiam (o do kit, o `onSelect` do item, o seu). O seu
`onClick` roda também no item desabilitado, que não age: confira
`state.disabled` antes de fazer efeito.

```tsx
import type { NavItemPropsFn } from "@geminexus/reactify";
```

## Definição

```ts
type NavItemPropsFn = (
  item: NavItem | NavChildItem,
  state: NavItemState,
) => NavItemDomProps | undefined;
```

Tipos do kit citados: [NavChildItem](https://geminexus.github.io/Reactify/api/tipos/NavChildItem.md), [NavItem](https://geminexus.github.io/Reactify/api/tipos/NavItem.md), [NavItemDomProps](https://geminexus.github.io/Reactify/api/tipos/NavItemDomProps.md), [NavItemState](https://geminexus.github.io/Reactify/api/tipos/NavItemState.md).

## Usado em

- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `navItemProps`
- [AppShell](https://geminexus.github.io/Reactify/api/AppShell.md): `navItemProps`
- [BottomNav](https://geminexus.github.io/Reactify/api/BottomNav.md): `itemProps`
- [Drawer](https://geminexus.github.io/Reactify/api/Drawer.md): `itemProps`
- [NavList](https://geminexus.github.io/Reactify/api/NavList.md): `itemProps`

## Citado pelos tipos

[NavListProps](https://geminexus.github.io/Reactify/api/tipos/NavListProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavItemPropsFn.json](https://geminexus.github.io/Reactify/api/types/NavItemPropsFn.json).
