# TriggerElement

Elemento que abre uma sobreposição (um `Button`): o `onClick` e o
`aria-haspopup` dele são preservados.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type TriggerElement = ReactElement<{
  onClick?: MouseEventHandler;
  "aria-haspopup"?: AriaAttributes["aria-haspopup"];
}, string | import("react").JSXElementConstructor<any>>;
```

## Usado em

- [CommandPalette](https://geminexus.github.io/Reactify/api/CommandPalette.md): `trigger`
- [Confirmation](https://geminexus.github.io/Reactify/api/Confirmation.md): `trigger`
- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `trigger`
- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `trigger`
- [Lightbox](https://geminexus.github.io/Reactify/api/Lightbox.md): `trigger`

## Citado pelos tipos

[ConfirmationOwnProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationOwnProps.md), [DialogProps](https://geminexus.github.io/Reactify/api/tipos/DialogProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TriggerElement.json](https://geminexus.github.io/Reactify/api/types/TriggerElement.json).
