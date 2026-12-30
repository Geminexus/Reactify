# TextButtonProps

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface TextButtonProps extends ButtonOwnProps {
  /**
   * `sm` para listas densas; `lg` para a ação de uma tela vazia; `xl` para a
   * chamada principal de uma página de apresentação ou de entrada (56px no
   * toque, 48px a partir de `sm`). Padrão: `md`.
   * Aceita valor por breakpoint (`{ base: "sm", md: "md" }`), resolvido por CSS.
   */
  size?: Responsive<"sm" | "md" | "lg" | "xl">;
}
```

Tipos do kit citados: [ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Citado pelos tipos

[ButtonProps](https://geminexus.github.io/Reactify/api/tipos/ButtonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TextButtonProps.json](https://geminexus.github.io/Reactify/api/types/TextButtonProps.json).
