# ChipNativeProps

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type ChipNativeProps<T extends "span" | "button" | "a"> = { [P in Exclude<keyof ComponentProps<T>, "children" | "color" | "onClick" | "ref" | "disabled" | "href" | keyof WithoutAnchorProps | keyof WithoutFormProps>]: ComponentProps<T>[P]; };
```

Tipos do kit citados: [WithoutAnchorProps](https://geminexus.github.io/Reactify/api/tipos/WithoutAnchorProps.md), [WithoutFormProps](https://geminexus.github.io/Reactify/api/tipos/WithoutFormProps.md).

## Citado pelos tipos

[ChipButton](https://geminexus.github.io/Reactify/api/tipos/ChipButton.md), [ChipLink](https://geminexus.github.io/Reactify/api/tipos/ChipLink.md), [ChipStatic](https://geminexus.github.io/Reactify/api/tipos/ChipStatic.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipNativeProps.json](https://geminexus.github.io/Reactify/api/types/ChipNativeProps.json).
