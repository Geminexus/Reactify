# TagsFieldSlotProps

As subpeças do `tags`, além das da moldura: o `Chip` de cada etiqueta e o
`ListItem` de cada sugestão.

```tsx
import type { TagsFieldSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface TagsFieldSlotProps extends InputSlotProps {
  /** O `ListItem` de cada sugestão: `density`, `className`, `classNames`. */
  listItem: Pick<ListItemProps, "density" | "className" | "classNames">;
  /** O `Chip` de cada etiqueta: `variant`, `color`, `density`, `className`, `classNames`. */
  chip: Pick<ChipProps, "color" | "density" | "className" | "classNames"> & {
    /** O chip da etiqueta fecha: `plain` (sem fundo nem fio) não vale nele. */
    variant?: Exclude<ChipVariant, "plain">;
  };
}
```

Tipos do kit citados: [ChipProps](https://geminexus.github.io/Reactify/api/tipos/ChipProps.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [InputSlotProps](https://geminexus.github.io/Reactify/api/tipos/InputSlotProps.md), [ListItemProps](https://geminexus.github.io/Reactify/api/tipos/ListItemProps.md).

## Usado em

- [TagsField](https://geminexus.github.io/Reactify/api/TagsField.md): `slotProps`

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TagsFieldSlotProps.json](https://geminexus.github.io/Reactify/api/types/TagsFieldSlotProps.json).
