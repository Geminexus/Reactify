# SelectFieldSlotProps

As subpeças do `select`, além das da moldura: o `ListItem` da opção padrão
(sem `renderItem`).

```tsx
import type { SelectFieldSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface SelectFieldSlotProps extends FieldSlotProps {
  /** O `ListItem` da opção padrão: `density`, `className`, `classNames`. */
  listItem: Pick<ListItemProps, "density" | "className" | "classNames">;
}
```

Tipos do kit citados: [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md), [ListItemProps](https://geminexus.github.io/Reactify/api/tipos/ListItemProps.md).

## Usado em

- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `slotProps`

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SelectFieldSlotProps.json](https://geminexus.github.io/Reactify/api/types/SelectFieldSlotProps.json).
