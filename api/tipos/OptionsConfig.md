# OptionsConfig

As opções na config do `FormBuilder`: a lista não tem tipo próprio de item
(a config é uma união), então a chave é qualquer texto e a função anota o
item (`(cliente: Cliente) => cliente.nome`). O campo convencional
(`SelectField` e afins) infere o tipo do item e confere as chaves.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface OptionsConfig extends FieldOptionAccessors {
  options: FieldOptions<object>;
}
```

Tipos do kit citados: [FieldOptionAccessors](https://geminexus.github.io/Reactify/api/tipos/FieldOptionAccessors.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md).

## Citado pelos tipos

[AutocompleteSource](https://geminexus.github.io/Reactify/api/tipos/AutocompleteSource.md), [FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/OptionsConfig.json](https://geminexus.github.io/Reactify/api/types/OptionsConfig.json).
