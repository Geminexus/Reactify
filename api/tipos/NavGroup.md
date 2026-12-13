# NavGroup

Grupo com filhos: abre um submenu (flyout ou acordeão). Ele mesmo não
navega; fica marcado como ativo quando um filho (ou um neto, num
`NavChildGroup`) é a página aberta.

```tsx
import type { NavGroup } from "@geminexus/reactify";
```

## Definição

```ts
interface NavGroup extends NavItemBase, NavItemIcons {
  /** `true` põe o grupo na barra inferior do celular, abrindo um menu com os filhos. */
  mobile?: boolean;
  /** Rótulo curto na `BottomNav` e inicial no rail (ver `NavLink.shortLabel`). */
  shortLabel?: string;
  children: ReadonlyArray<NavChildItem>;
}
```

Tipos do kit citados: [NavChildItem](https://geminexus.github.io/Reactify/api/tipos/NavChildItem.md), [NavItemBase](https://geminexus.github.io/Reactify/api/tipos/NavItemBase.md), [NavItemIcons](https://geminexus.github.io/Reactify/api/tipos/NavItemIcons.md).

## Citado pelos tipos

[NavItem](https://geminexus.github.io/Reactify/api/tipos/NavItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavGroup.json](https://geminexus.github.io/Reactify/api/types/NavGroup.json).
