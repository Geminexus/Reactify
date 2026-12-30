# ActionItemPropsFn

Props do elemento interativo de cada ação (o item do menu, o botão da
barra, o comando da paleta): pré-carregar o destino no hover, marcar para
teste, medir. O kit vence nos atributos que ele mesmo põe (`role`,
`aria-*` de estado, `tabIndex`, `data-*` dos `States`); `className` e
`style` somam; os eventos encadeiam, o do kit primeiro (o `onSelect` e a
confirmação rodam antes do seu `onClick`). Na ação com `href`, as props
chegam ao `linkRenderer`.

```tsx
import type { ActionItemPropsFn } from "@geminexus/reactify";
```

## Definição

```ts
type ActionItemPropsFn = (
  action: ActionConfig,
  state: ActionItemState,
) => ItemDomProps | undefined;
```

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemState](https://geminexus.github.io/Reactify/api/tipos/ActionItemState.md), [ItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ItemDomProps.md).

## Usado em

- [ActionBar](https://geminexus.github.io/Reactify/api/ActionBar.md): `itemProps`
- [ActionMenu](https://geminexus.github.io/Reactify/api/ActionMenu.md): `itemProps`
- [CommandPalette](https://geminexus.github.io/Reactify/api/CommandPalette.md): `itemProps`
- [ContextMenu](https://geminexus.github.io/Reactify/api/ContextMenu.md): `itemProps`
- [UserMenu](https://geminexus.github.io/Reactify/api/UserMenu.md): `itemProps`

## Citado pelos tipos

[ActionBarProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarProps.md), [ActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionItemPropsFn.json](https://geminexus.github.io/Reactify/api/types/ActionItemPropsFn.json).
