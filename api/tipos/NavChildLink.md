# NavChildLink

Link dentro de um grupo (submenu): sem ícone.

```tsx
import type { NavChildLink } from "@geminexus/reactify";
```

## Definição

```ts
interface NavChildLink extends NavItemBase {
  href: string;
  /** Casa só o caminho igual ao `href` (ver `NavLink.exact`). */
  exact?: boolean;
  /** Onde abrir o link. Com `_blank`, o kit soma `rel="noopener noreferrer"`. */
  target?: string;
  /** Efeito ao seguir o link (ver `NavLink.onSelect`). */
  onSelect?: () => void;
}
```

Tipos do kit citados: [NavItemBase](https://geminexus.github.io/Reactify/api/tipos/NavItemBase.md).

## Citado pelos tipos

[NavChildGroup](https://geminexus.github.io/Reactify/api/tipos/NavChildGroup.md), [NavChildItem](https://geminexus.github.io/Reactify/api/tipos/NavChildItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavChildLink.json](https://geminexus.github.io/Reactify/api/types/NavChildLink.json).
