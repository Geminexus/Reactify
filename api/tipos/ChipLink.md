# ChipLink

Chip link: `href` desenha o link do `linkRenderer`, com as props de `<a>`
(`target`, `rel`, `download`), que ele espalha no elemento.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface ChipLink
  extends
    ChipClickableBase,
    ChipNativeProps<"a">,
    Pick<ComponentProps<"a">, "target" | "rel" | "download" | "hrefLang" | "referrerPolicy">,
    WithoutFormProps {
  /** A raiz: o elemento desenhado, `span`, `button` ou `a` (pela forma do chip). */
  ref?: Ref<HTMLAnchorElement>;
  /** Destino; desenha o link do `linkRenderer`. */
  href: string;
  onClick?: never;
  selected?: never;
}
```

Tipos do kit citados: [ChipClickableBase](https://geminexus.github.io/Reactify/api/tipos/ChipClickableBase.md), [ChipNativeProps](https://geminexus.github.io/Reactify/api/tipos/ChipNativeProps.md), [WithoutFormProps](https://geminexus.github.io/Reactify/api/tipos/WithoutFormProps.md).

## Citado pelos tipos

[ChipProps](https://geminexus.github.io/Reactify/api/tipos/ChipProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipLink.json](https://geminexus.github.io/Reactify/api/types/ChipLink.json).
