# KitPreferences

As preferências da pessoa: tema, tamanho do texto e densidade.

```tsx
import type { KitPreferences } from "@geminexus/reactify";
```

## Definição

```ts
interface KitPreferences {
  theme: KitTheme;
  /** `undefined` segue o app. */
  size: KitSize | undefined;
  /** `undefined` segue o app. */
  density: KitDensity | undefined;
}
```

Tipos do kit citados: [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitSize](https://geminexus.github.io/Reactify/api/tipos/KitSize.md), [KitTheme](https://geminexus.github.io/Reactify/api/tipos/KitTheme.md).

## Citado pelos tipos

[KitPreferencesConfig](https://geminexus.github.io/Reactify/api/tipos/KitPreferencesConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitPreferences.json](https://geminexus.github.io/Reactify/api/types/KitPreferences.json).
