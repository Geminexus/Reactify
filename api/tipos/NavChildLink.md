# NavChildLink

Link dentro de um grupo (submenu): sem ícone.

```tsx
import type { NavChildLink } from "@geminexus/reactify";
```

## Definição

```ts
interface NavChildLink {
  id: string;
  label: string;
  href: string;
  badge?: number;
  /** Casa só o caminho igual ao `href` (ver `NavLink.exact`). */
  exact?: boolean;
  /** Indisponível, com o motivo em texto (ver `NavLink.disabled`). */
  disabled?: boolean | string;
  /** Onde abrir o link. Com `_blank`, o kit soma `rel="noopener noreferrer"`. */
  target?: string;
  "data-testid"?: string;
}
```

## Citado pelos tipos

[NavChildGroup](https://geminexus.github.io/Reactify/api/tipos/NavChildGroup.md), [NavChildItem](https://geminexus.github.io/Reactify/api/tipos/NavChildItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavChildLink.json](https://geminexus.github.io/Reactify/api/types/NavChildLink.json).
