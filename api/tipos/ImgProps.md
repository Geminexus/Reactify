# ImgProps

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type ImgProps = Omit<ComponentProps<"img">, "src" | "srcSet" | "sizes" | "alt">;
```

## Citado pelos tipos

[ImageSlotProps](https://geminexus.github.io/Reactify/api/tipos/ImageSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ImgProps.json](https://geminexus.github.io/Reactify/api/types/ImgProps.json).
