# SearchItemState

O que o `renderItem` do `search` recebe além do item.

```tsx
import type { SearchItemState } from "@geminexus/reactify";
```

## Definição

```ts
interface SearchItemState {
  /** Destacado (seta ou ponteiro): Enter o escolhe. */
  highlighted: boolean;
  /** O texto que gerou as sugestões (o último `onQueryChange`). */
  query: string;
}
```

## Usado em

- [SearchField](https://geminexus.github.io/Reactify/api/SearchField.md): `renderItem`

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SearchItemState.json](https://geminexus.github.io/Reactify/api/types/SearchItemState.json).
