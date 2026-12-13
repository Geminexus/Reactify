# ChipStatic

Chip estático: superfície sem ação; só o fechar é interativo.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface ChipStatic extends ChipNativeProps<"span">, WithoutAnchorProps, WithoutFormProps {
  /** A raiz: o elemento desenhado, `span`, `button` ou `a` (pela forma do chip). */
  ref?: Ref<HTMLSpanElement>;
  /** Estilo da superfície. Padrão: `tonal`. `plain` só vale em chip clicável. */
  variant?: Exclude<ChipVariant, "plain">;
  onClick?: never;
  href?: never;
  selected?: never;
  disabled?: never;
  /**
   * Mostra o botão de fechar, que chama `onClose`. Padrão: `true` quando há
   * `onClose`; `false` o esconde mesmo com `onClose`.
   */
  closable?: boolean;
  /** Chamado ao clicar no botão de fechar; quem usa remove o chip. Sozinho, já mostra o fechar. */
  onClose?: () => void;
  /** Nome acessível do botão de fechar. Padrão: o texto do chip junto do `chipCloseNamed` das mensagens ("Remover Pedidos atrasados"); sem texto, o `chipClose` ("Remover"). */
  closeLabel?: string;
}
```

Tipos do kit citados: [ChipNativeProps](https://geminexus.github.io/Reactify/api/tipos/ChipNativeProps.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [WithoutAnchorProps](https://geminexus.github.io/Reactify/api/tipos/WithoutAnchorProps.md), [WithoutFormProps](https://geminexus.github.io/Reactify/api/tipos/WithoutFormProps.md).

## Citado pelos tipos

[ChipProps](https://geminexus.github.io/Reactify/api/tipos/ChipProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipStatic.json](https://geminexus.github.io/Reactify/api/types/ChipStatic.json).
