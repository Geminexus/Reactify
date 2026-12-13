# DialogContent

Conteúdo do diálogo: um nó, ou uma função que recebe os `DialogControls`.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type DialogContent = ReactNode | ((controls: DialogControls) => ReactNode);
```

Tipos do kit citados: [DialogControls](https://geminexus.github.io/Reactify/api/tipos/DialogControls.md).

## Usado em

- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `children`, `actions`

## Citado pelos tipos

[DialogProps](https://geminexus.github.io/Reactify/api/tipos/DialogProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DialogContent.json](https://geminexus.github.io/Reactify/api/types/DialogContent.json).
