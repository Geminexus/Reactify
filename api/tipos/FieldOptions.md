# FieldOptions

Opções como lista de objetos do kit (`FieldOption`), de textos (`"Pago"` é
valor e rótulo) ou de objetos da API, lidos por `optionLabel` e
`optionValue`.

```tsx
import type { FieldOptions } from "@geminexus/reactify";
```

## Definição

```ts
type FieldOptions<T = unknown> = readonly FieldOption[] | readonly string[] | readonly T[];
```

Tipos do kit citados: [FieldOption](https://geminexus.github.io/Reactify/api/tipos/FieldOption.md).

## Usado em

- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `options`
- [CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md): `options`
- [RadioField](https://geminexus.github.io/Reactify/api/RadioField.md): `options`
- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `options`

## Citado pelos tipos

[AutocompleteSource](https://geminexus.github.io/Reactify/api/tipos/AutocompleteSource.md), [OptionsConfig](https://geminexus.github.io/Reactify/api/tipos/OptionsConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldOptions.json](https://geminexus.github.io/Reactify/api/types/FieldOptions.json).
