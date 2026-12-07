# ChangeValue

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type ChangeValue<V> = null extends V ? NonNullable<V> | undefined : V;
```

## Usado em

- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `onChange`
- [RadioField](https://geminexus.github.io/Reactify/api/RadioField.md): `onChange`
- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `onChange`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChangeValue.json](https://geminexus.github.io/Reactify/api/types/ChangeValue.json).
