# KitVisualConfig

O subconjunto visual da config do app: o que chega ao `<html>`.

```tsx
import type { KitVisualConfig } from "@geminexus/reactify";
```

## Definição

```ts
interface KitVisualConfig {
  brand?: string;
  brandAccent?: string;
  radius?: KitRadius;
  font?: KitFontConfig;
  scale?: Responsive<number>;
  density?: Responsive<KitDensity>;
}
```

Tipos do kit citados: [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitFontConfig](https://geminexus.github.io/Reactify/api/tipos/KitFontConfig.md), [KitRadius](https://geminexus.github.io/Reactify/api/tipos/KitRadius.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Citado pelos tipos

[KitConfig](https://geminexus.github.io/Reactify/api/tipos/KitConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitVisualConfig.json](https://geminexus.github.io/Reactify/api/types/KitVisualConfig.json).
