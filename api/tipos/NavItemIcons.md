# NavItemIcons

Os ícones do item de primeiro nível, por estado e por plataforma. A escolha
é do kit (`navItemIcon`), igual em todas as peças:

- lista da `Drawer`, rail, flyout e `AppBar`: `activeIcon ?? icon` no item
  ativo, `icon` no resto;
- `BottomNav`: inativo, `mobileIcon ?? icon`; ativo,
  `mobileActiveIcon ?? activeIcon ?? mobileIcon ?? icon`, nessa ordem.

Com `activeIcon: false` na peça (ou na chave `NavList`, `Drawer` ou
`BottomNav` dos padrões), o ativo mantém o ícone do inativo.

```tsx
import type { NavItemIcons } from "@geminexus/reactify";
```

## Definição

```ts
interface NavItemIcons {
  /** Ícone do item. Sem ele, a lista aberta mostra só o rótulo e o rail, a inicial. */
  icon?: ReactNode;
  /**
   * Ícone do item ativo (a página aberta, ou o grupo que a contém), como a
   * versão preenchida do `icon`. Vale em todos os modos; sem ele, o ativo usa
   * o `icon`.
   */
  activeIcon?: ReactNode;
  /**
   * Ícone na barra do celular (`BottomNav`), par do `shortLabel`. Sem ele, a
   * barra usa o `icon`.
   */
  mobileIcon?: ReactNode;
  /**
   * Ícone do item ativo na `BottomNav`. Sem ele, vale o `activeIcon`, depois
   * o `mobileIcon` e por fim o `icon`.
   */
  mobileActiveIcon?: ReactNode;
}
```

## Citado pelos tipos

[NavAction](https://geminexus.github.io/Reactify/api/tipos/NavAction.md), [NavGroup](https://geminexus.github.io/Reactify/api/tipos/NavGroup.md), [NavLink](https://geminexus.github.io/Reactify/api/tipos/NavLink.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavItemIcons.json](https://geminexus.github.io/Reactify/api/types/NavItemIcons.json).
