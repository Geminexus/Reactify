# CodeThemeLoader

Carrega um tema do shiki: `() => import("shiki/themes/<nome>.mjs")`.

```tsx
import type { CodeThemeLoader } from "@geminexus/reactify";
```

## Definição

```ts
type CodeThemeLoader = () => Promise<{ default: ThemeRegistration }>;
```

## Citado pelos tipos

[CodeTheme](https://geminexus.github.io/Reactify/api/tipos/CodeTheme.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CodeThemeLoader.json](https://geminexus.github.io/Reactify/api/types/CodeThemeLoader.json).
