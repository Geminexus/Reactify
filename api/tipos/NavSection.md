# NavSection

```tsx
import type { NavSection } from "@geminexus/reactify";
```

## Definição

```ts
interface NavSection {
  id: string;
  /** Título da seção; sem ele, a seção não tem cabeçalho. */
  label?: ReactNode;
  items: ReadonlyArray<NavItem>;
}
```

Tipos do kit citados: [NavItem](https://geminexus.github.io/Reactify/api/tipos/NavItem.md).

## Citado pelos tipos

[NavConfig](https://geminexus.github.io/Reactify/api/tipos/NavConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavSection.json](https://geminexus.github.io/Reactify/api/types/NavSection.json).
