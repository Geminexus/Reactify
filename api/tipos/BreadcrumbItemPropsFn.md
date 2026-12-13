# BreadcrumbItemPropsFn

Props do elemento do nível (o link, a página atual ou o texto do meio):
pré-carregar a rota no hover, marcar para teste. O kit vence nos atributos
que ele põe (`aria-current`, `aria-label`, `data-current`); `className` e
`style` somam e os eventos encadeiam, o do kit primeiro. Nos níveis
com link, as props chegam ao `linkRenderer`.

```tsx
import type { BreadcrumbItemPropsFn } from "@geminexus/reactify";
```

## Definição

```ts
type BreadcrumbItemPropsFn = (
  item: BreadcrumbConfig,
  state: BreadcrumbItemState,
) => ItemDomProps | undefined;
```

Tipos do kit citados: [BreadcrumbConfig](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbConfig.md), [BreadcrumbItemState](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbItemState.md), [ItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ItemDomProps.md).

## Usado em

- [Breadcrumbs](https://geminexus.github.io/Reactify/api/Breadcrumbs.md): `itemProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/BreadcrumbItemPropsFn.json](https://geminexus.github.io/Reactify/api/types/BreadcrumbItemPropsFn.json).
