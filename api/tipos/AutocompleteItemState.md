# AutocompleteItemState

Estado da opção que o `renderItem` do autocomplete recebe.

```tsx
import type { AutocompleteItemState } from "@geminexus/reactify";
```

## Definição

```ts
interface AutocompleteItemState {
  /** A opção está no valor do campo. */
  selected: boolean;
  /** A opção está destacada (teclado ou ponteiro): Enter a escolhe. */
  active: boolean;
}
```

## Usado em

- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `renderItem`

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AutocompleteItemState.json](https://geminexus.github.io/Reactify/api/types/AutocompleteItemState.json).
