# ListItemRenderState

O lugar do item na lista, o segundo argumento do `render`, do `renderItem` e do `itemProps`.

```tsx
import type { ListItemRenderState } from "@geminexus/reactify";
```

## Definição

```ts
interface ListItemRenderState {
  /** Índice em `items`, a partir de 0. */
  index: number;
  /** A posição mostrada no `ordered`: `start + index`. */
  position: number;
  layout: ListLayout;
}
```

Tipos do kit citados: [ListLayout](https://geminexus.github.io/Reactify/api/tipos/ListLayout.md).

## Usado em

- [List](https://geminexus.github.io/Reactify/api/List.md): `itemProps`, `render`, `renderItem`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ListItemRenderState.json](https://geminexus.github.io/Reactify/api/types/ListItemRenderState.json).
