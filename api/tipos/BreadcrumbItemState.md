# BreadcrumbItemState

O estado de um nível para o `itemProps`.

```tsx
import type { BreadcrumbItemState } from "@geminexus/reactify";
```

## Definição

```ts
interface BreadcrumbItemState {
  /** Posição do nível na lista `items` (0 na raiz). */
  index: number;
  /** É a página atual (o último nível). */
  current: boolean;
}
```

## Citado pelos tipos

[BreadcrumbItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbItemPropsFn.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/BreadcrumbItemState.json](https://geminexus.github.io/Reactify/api/types/BreadcrumbItemState.json).
