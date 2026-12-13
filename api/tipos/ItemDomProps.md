# ItemDomProps

Props do elemento interativo de um item (a aba, o item do menu, o botão da
barra), que o `itemProps` de uma peça devolve: eventos, `data-*`, `aria-*`,
`className` e `style`. O kit vence nos atributos que ele mesmo põe; em toda
peça, `role`, `tabIndex`, `aria-disabled`, `aria-describedby`, `data-slot`,
`data-variant` e `data-disabled` nunca vêm do app, e cada peça soma o
estado dela (`aria-current`, `aria-selected`, os `data-*` dos `States`).
`className` soma; `style` soma por propriedade, e a do kit vence no
conflito (a posição e o tamanho que ele calcula). Os eventos encadeiam, o
do kit primeiro e o seu depois.

```tsx
import type { ItemDomProps } from "@geminexus/reactify";
```

## Definição

```ts
type ItemDomProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  [key: `data-${string}`]: string | undefined;
};
```

## Usado em

- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `itemProps`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `itemProps`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `rowProps`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `itemProps`

## Citado pelos tipos

[ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [BreadcrumbItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbItemPropsFn.md), [TabsOwnProps](https://geminexus.github.io/Reactify/api/tipos/TabsOwnProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ItemDomProps.json](https://geminexus.github.io/Reactify/api/types/ItemDomProps.json).
