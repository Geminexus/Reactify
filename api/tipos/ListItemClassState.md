# ListItemClassState

O estado que a função de cada parte em `classNames` recebe, com os mesmos
nomes dos `data-*` da raiz (`listItemStates`).

```tsx
import type { ListItemClassState } from "@geminexus/reactify";
```

## Definição

```ts
interface ListItemClassState {
  selected: boolean;
  disabled: boolean;
}
```

## Usado em

- [ListItem](https://geminexus.github.io/Reactify/api/ListItem.md): `classNames`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ListItemClassState.json](https://geminexus.github.io/Reactify/api/types/ListItemClassState.json).
