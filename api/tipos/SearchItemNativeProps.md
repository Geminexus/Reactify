# SearchItemNativeProps

Atributos e eventos por sugestão (`itemProps`): os do papel `option` ficam com o kit.

```tsx
import type { SearchItemNativeProps } from "@geminexus/reactify";
```

## Definição

```ts
type SearchItemNativeProps = Omit<
  HTMLAttributes<HTMLElement>,
  "role" | "id" | "children" | "aria-selected" | "aria-disabled"
>;
```

## Usado em

- [SearchField](https://geminexus.github.io/Reactify/api/SearchField.md): `itemProps`

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SearchItemNativeProps.json](https://geminexus.github.io/Reactify/api/types/SearchItemNativeProps.json).
