# InputSlotProps

As subpeças dos campos de texto (texto, área de texto, número, moeda,
segredo, busca e autocomplete), além das da moldura: o `input` (ou o
`textarea`), com os atributos nativos de `FieldInputProps`.

```tsx
import type { InputSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface InputSlotProps extends FieldSlotProps {
  /** Atributos nativos do controle (`maxLength`, `autoComplete`, `enterKeyHint`…). */
  input: FieldInputProps;
}
```

Tipos do kit citados: [FieldInputProps](https://geminexus.github.io/Reactify/api/tipos/FieldInputProps.md), [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md).

## Usado em

- [ColorField](https://geminexus.github.io/Reactify/api/ColorField.md): `slotProps`
- [CurrencyField](https://geminexus.github.io/Reactify/api/CurrencyField.md): `slotProps`
- [NumberField](https://geminexus.github.io/Reactify/api/NumberField.md): `slotProps`
- [SecretField](https://geminexus.github.io/Reactify/api/SecretField.md): `slotProps`
- [TextareaField](https://geminexus.github.io/Reactify/api/TextareaField.md): `slotProps`
- [TextField](https://geminexus.github.io/Reactify/api/TextField.md): `slotProps`
- [TimeField](https://geminexus.github.io/Reactify/api/TimeField.md): `slotProps`

## Citado pelos tipos

[AutocompleteFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/AutocompleteFieldSlotProps.md), [FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md), [SearchFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/SearchFieldSlotProps.md), [TagsFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/TagsFieldSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/InputSlotProps.json](https://geminexus.github.io/Reactify/api/types/InputSlotProps.json).
