# DistributiveOmit

`Omit` por membro da união: o `Omit` comum junta a união e perde o
discriminante (`onSelect` x `href`). Interno.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
```

## Citado pelos tipos

[DataTableFilterField](https://geminexus.github.io/Reactify/api/tipos/DataTableFilterField.md), [IdlessAction](https://geminexus.github.io/Reactify/api/tipos/IdlessAction.md), [SkeletonPreset](https://geminexus.github.io/Reactify/api/tipos/SkeletonPreset.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DistributiveOmit.json](https://geminexus.github.io/Reactify/api/types/DistributiveOmit.json).
