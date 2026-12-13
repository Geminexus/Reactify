# ChipButton

Chip botão: `onClick` desenha um `<button type="button">`, com as props de `<button>`.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface ChipButton
  extends
    ChipClickableBase,
    ChipNativeProps<"button">,
    Pick<ComponentProps<"button">, "form" | "formAction">,
    WithoutAnchorProps {
  /** A raiz: o elemento desenhado, `span`, `button` ou `a` (pela forma do chip). */
  ref?: Ref<HTMLButtonElement>;
  /** Só vale com `onClick`, e sempre `button`: o chip não envia formulário. */
  type?: "button";
  /** Chamado no clique, com o evento; desenha um botão. */
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  href?: never;
  /**
   * Marcado (filtro ligado): `aria-pressed`, o ✓ antes do rótulo e a
   * superfície `tonal` no `color`. `false` marca como solto (`aria-pressed="false"`).
   */
  selected?: boolean;
}
```

Tipos do kit citados: [ChipClickableBase](https://geminexus.github.io/Reactify/api/tipos/ChipClickableBase.md), [ChipNativeProps](https://geminexus.github.io/Reactify/api/tipos/ChipNativeProps.md), [WithoutAnchorProps](https://geminexus.github.io/Reactify/api/tipos/WithoutAnchorProps.md).

## Citado pelos tipos

[ChipProps](https://geminexus.github.io/Reactify/api/tipos/ChipProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipButton.json](https://geminexus.github.io/Reactify/api/types/ChipButton.json).
