# NavGroup

Grupo com filhos: abre um submenu (flyout ou acordeão). Ele mesmo não
navega; fica marcado como ativo quando um filho (ou um neto, num
`NavChildGroup`) é a página aberta.

```tsx
import type { NavGroup } from "@geminexus/reactify";
```

## Definição

```ts
interface NavGroup {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: number;
  children: ReadonlyArray<NavChildItem>;
  /** Vai no botão que abre o grupo. */
  "data-testid"?: string;
}
```

Tipos do kit citados: [NavChildItem](https://geminexus.github.io/Reactify/api/tipos/NavChildItem.md).

## Citado pelos tipos

[NavItem](https://geminexus.github.io/Reactify/api/tipos/NavItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavGroup.json](https://geminexus.github.io/Reactify/api/types/NavGroup.json).
