# FieldOptionValue

Valor de uma opção: texto ou número. O formulário guarda o valor com o tipo
original (o número `42` continua número no envio) e compara com
`Object.is`: o texto `"42"` não casa com a opção `42`.

```tsx
import type { FieldOptionValue } from "@geminexus/reactify";
```

## Definição

```ts
type FieldOptionValue = string | number;
```

## Usado em

- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `defaultValue`, `loadOption`, `value`, `optionValue`
- [CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md): `optionValue`
- [RadioField](https://geminexus.github.io/Reactify/api/RadioField.md): `defaultValue`, `value`, `optionValue`
- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `defaultValue`, `value`, `optionValue`

## Citado pelos tipos

[AutocompleteSource](https://geminexus.github.io/Reactify/api/tipos/AutocompleteSource.md), [FieldOption](https://geminexus.github.io/Reactify/api/tipos/FieldOption.md), [FieldOptionAccessors](https://geminexus.github.io/Reactify/api/tipos/FieldOptionAccessors.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldOptionValue.json](https://geminexus.github.io/Reactify/api/types/FieldOptionValue.json).
