# FieldSlotProps

As subpeças do kit que a moldura de todo campo desenha, para o `slotProps`
da config. Somam às do kit e vencem os padrões da subpeça (`Popover`).

```tsx
import type { FieldSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface FieldSlotProps {
  /** O popover dos demais erros (o selo "+N"): `side`, `align`, `className`, `classNames`. */
  popover: Pick<PopoverProps, "side" | "align" | "className" | "classNames">;
}
```

Tipos do kit citados: [PopoverProps](https://geminexus.github.io/Reactify/api/tipos/PopoverProps.md).

## Usado em

- [CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md): `slotProps`
- [DateField](https://geminexus.github.io/Reactify/api/DateField.md): `slotProps`
- [FileField](https://geminexus.github.io/Reactify/api/FileField.md): `slotProps`
- [OtpField](https://geminexus.github.io/Reactify/api/OtpField.md): `slotProps`
- [RadioField](https://geminexus.github.io/Reactify/api/RadioField.md): `slotProps`
- [SliderField](https://geminexus.github.io/Reactify/api/SliderField.md): `slotProps`
- [SwitchField](https://geminexus.github.io/Reactify/api/SwitchField.md): `slotProps`

## Citado pelos tipos

[FieldBase](https://geminexus.github.io/Reactify/api/tipos/FieldBase.md), [InputSlotProps](https://geminexus.github.io/Reactify/api/tipos/InputSlotProps.md), [SelectFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/SelectFieldSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldSlotProps.json](https://geminexus.github.io/Reactify/api/types/FieldSlotProps.json).
