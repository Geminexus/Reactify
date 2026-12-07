# KitCssColor

Cor CSS livre, pelos formatos aceitos: hexadecimal, funções de cor
(`rgb`, `hsl`, `oklch`, `oklab`, `lab`, `lch`, `color`, `color-mix`) e
variável CSS (`var(--x)`). Nome solto (`red`) não compila.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type KitCssColor =
  | `#${string}`
  | `rgb(${string}`
  | `rgba(${string}`
  | `hsl(${string}`
  | `hsla(${string}`
  | `oklch(${string}`
  | `oklab(${string}`
  | `lab(${string}`
  | `lch(${string}`
  | `color(${string}`
  | `color-mix(${string}`
  | `var(--${string})`
  | "currentColor";
```

## Citado pelos tipos

[KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitCssColor.json](https://geminexus.github.io/Reactify/api/types/KitCssColor.json).
