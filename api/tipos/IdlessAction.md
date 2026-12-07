# IdlessAction

Ação sem `id`, para quem não a lista (a ação do vazio, a do toast).

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type IdlessAction = DistributiveOmit<ActionConfig, "id"> & { id?: string };
```

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [DistributiveOmit](https://geminexus.github.io/Reactify/api/tipos/DistributiveOmit.md).

## Citado pelos tipos

[EmptyAction](https://geminexus.github.io/Reactify/api/tipos/EmptyAction.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/IdlessAction.json](https://geminexus.github.io/Reactify/api/types/IdlessAction.json).
