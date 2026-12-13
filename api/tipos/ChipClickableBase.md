# ChipClickableBase

O que o chip clicável (botão ou link) tem em comum.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface ChipClickableBase {
  /** Estilo da superfície. Padrão: `tonal`. */
  variant?: ChipVariant;
  closable?: never;
  onClose?: never;
  closeLabel?: never;
  /**
   * Bloqueia o chip: o botão não chama o `onClick` e o link vira um
   * `<span role="link" aria-disabled>` sem destino. Texto não vazio é o
   * motivo, como no `Button`: o chip segue focável, e o motivo abre num
   * tooltip (mouse, foco e toque) e vira a descrição acessível. Com motivo, o
   * Chip desenha um irmão `sr-only` (a descrição) ao lado da raiz.
   */
  disabled?: boolean | string;
}
```

Tipos do kit citados: [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md).

## Citado pelos tipos

[ChipButton](https://geminexus.github.io/Reactify/api/tipos/ChipButton.md), [ChipLink](https://geminexus.github.io/Reactify/api/tipos/ChipLink.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipClickableBase.json](https://geminexus.github.io/Reactify/api/types/ChipClickableBase.json).
