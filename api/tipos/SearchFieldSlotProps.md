# SearchFieldSlotProps

As subpeças do `search`, além das da moldura: o `ListItem` da sugestão
padrão (sem `renderItem`).

```tsx
import type { SearchFieldSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface SearchFieldSlotProps extends InputSlotProps {
  /** O `ListItem` da sugestão padrão: `density`, `className`, `classNames`. */
  listItem: Pick<ListItemProps, "density" | "className" | "classNames">;
}
```

Tipos do kit citados: [InputSlotProps](https://geminexus.github.io/Reactify/api/tipos/InputSlotProps.md), [ListItemProps](https://geminexus.github.io/Reactify/api/tipos/ListItemProps.md).

## Usado em

- [SearchField](https://geminexus.github.io/Reactify/api/SearchField.md): `slotProps`

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SearchFieldSlotProps.json](https://geminexus.github.io/Reactify/api/types/SearchFieldSlotProps.json).
