# AutocompleteFieldSlotProps

As subpeças do `autocomplete`, além das da moldura: o `ListItem` da opção
padrão (sem `renderItem`) e do item "Criar", e o `Chip` de cada escolha do
`multiple`.

```tsx
import type { AutocompleteFieldSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface AutocompleteFieldSlotProps extends InputSlotProps {
  /** O `ListItem` da opção padrão e do "Criar": `density`, `className`, `classNames`. */
  listItem: Pick<ListItemProps, "density" | "className" | "classNames">;
  /** O `Chip` de cada escolha do `multiple`: `variant`, `color`, `density`, `className`, `classNames`. */
  chip: Pick<ChipProps, "color" | "density" | "className" | "classNames"> & {
    /** O chip das escolhas fecha: `plain` (sem fundo nem fio) não vale nele. */
    variant?: Exclude<ChipVariant, "plain">;
  };
}
```

Tipos do kit citados: [ChipProps](https://geminexus.github.io/Reactify/api/tipos/ChipProps.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [InputSlotProps](https://geminexus.github.io/Reactify/api/tipos/InputSlotProps.md), [ListItemProps](https://geminexus.github.io/Reactify/api/tipos/ListItemProps.md).

## Usado em

- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `slotProps`

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AutocompleteFieldSlotProps.json](https://geminexus.github.io/Reactify/api/types/AutocompleteFieldSlotProps.json).
