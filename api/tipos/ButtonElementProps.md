# ButtonElementProps

Sem `href`: as props do `<button>` (do `Button` do Base UI) e o `ref` dele.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface ButtonElementProps
  extends
    Omit<
      ButtonPrimitive.Props,
      "className" | "color" | "disabled" | "children" | keyof WithoutAnchorProps
    >,
    WithoutAnchorProps {
  /** Conteúdo do botão: o rótulo. */
  children?: ReactNode;
  href?: undefined;
  /**
   * Botão de alternância (favoritar, seguir, silenciar), controlado: marcado
   * ou não. Com `pressed`, `defaultPressed` ou `onPressedChange`, o botão ganha
   * `aria-pressed` e `data-pressed` e o clique alterna o estado (o `onClick`
   * roda antes; `event.preventDefault()` nele não alterna). Marcado, o
   * `outlined` e o `text` ganham o fundo `tonal` da cor, e o `tonal`, o
   * `flat`; o `flat` e o `plain` ficam como estão (use o `pressedIcon`). O
   * rótulo não muda: o estado sai do `aria-pressed`.
   *
   * @example
   * <Button size="icon" variant="text" aria-label="Favoritar" defaultPressed={false} pressedIcon={<HeartIcon fill="currentColor" aria-hidden />}><HeartIcon aria-hidden /></Button>
   */
  pressed?: boolean;
  /** Estado inicial da alternância, sem controlar. Ver `pressed`. */
  defaultPressed?: boolean;
  /** Chamado a cada alternância pedida, com o estado novo. */
  onPressedChange?: (pressed: boolean) => void;
  /**
   * O ícone do estado marcado (o coração cheio): toma o lugar do
   * `prependIcon` (ou, sem ele, do `appendIcon`; no `size="icon"` sem os
   * dois, do conteúdo). Sem ícone nenhum, entra antes do rótulo.
   */
  pressedIcon?: ReactNode;
}
```

Tipos do kit citados: [WithoutAnchorProps](https://geminexus.github.io/Reactify/api/tipos/WithoutAnchorProps.md).

## Citado pelos tipos

[ButtonProps](https://geminexus.github.io/Reactify/api/tipos/ButtonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ButtonElementProps.json](https://geminexus.github.io/Reactify/api/types/ButtonElementProps.json).
