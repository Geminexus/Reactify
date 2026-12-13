# WithoutAnchorProps

Sem as props de `<a>`: a forma que não é link. O `rel` fica de fora: nos
tipos do React ele é atributo global (RDFa, `HTMLAttributes`), e fechá-lo
quebraria quem repassa as props nativas de qualquer elemento.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface WithoutAnchorProps {
  target?: never;
  download?: never;
  hrefLang?: never;
  referrerPolicy?: never;
}
```

## Citado pelos tipos

[ButtonElementProps](https://geminexus.github.io/Reactify/api/tipos/ButtonElementProps.md), [ChipButton](https://geminexus.github.io/Reactify/api/tipos/ChipButton.md), [ChipNativeProps](https://geminexus.github.io/Reactify/api/tipos/ChipNativeProps.md), [ChipStatic](https://geminexus.github.io/Reactify/api/tipos/ChipStatic.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/WithoutAnchorProps.json](https://geminexus.github.io/Reactify/api/types/WithoutAnchorProps.json).
