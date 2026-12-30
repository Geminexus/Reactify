# ItemFieldConfig

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type ItemFieldConfig<C> = C extends unknown
  ? Omit<C, "show" | "disabled" | "required"> & { disabled?: boolean; required?: boolean | string }
  : never;
```

## Citado pelos tipos

[RepeatOf](https://geminexus.github.io/Reactify/api/tipos/RepeatOf.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ItemFieldConfig.json](https://geminexus.github.io/Reactify/api/types/ItemFieldConfig.json).
