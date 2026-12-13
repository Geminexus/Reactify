# FieldOptionState

Estado de uma opção para o `renderItem` (select, radio, checkbox e
autocomplete).

```tsx
import type { FieldOptionState } from "@geminexus/reactify";
```

## Definição

```ts
interface FieldOptionState {
  /** A opção está no valor do campo. */
  selected: boolean;
  /**
   * Destaque do teclado ou do ponteiro (select e autocomplete): Enter a
   * escolhe. No radio e no checkbox, sempre `false`.
   */
  active: boolean;
  /** A opção não se escolhe (`disabled` da opção ou do campo). */
  disabled: boolean;
}
```

## Citado pelos tipos

[FieldOptionRender](https://geminexus.github.io/Reactify/api/tipos/FieldOptionRender.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldOptionState.json](https://geminexus.github.io/Reactify/api/types/FieldOptionState.json).
