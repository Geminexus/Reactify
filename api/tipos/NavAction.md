# NavAction

Item que executa algo em vez de navegar (sair, trocar de conta): um
`button` na lista e no rail, em qualquer nível. Com `mobile`, vira botão
na `BottomNav`.

```tsx
import type { NavAction } from "@geminexus/reactify";
```

## Definição

```ts
interface NavAction extends NavItemBase, NavItemIcons {
  type: "action";
  /** `true` põe a ação na barra inferior do celular (`BottomNav`). */
  mobile?: boolean;
  /** Rótulo curto na `BottomNav` e inicial no rail (ver `NavLink.shortLabel`). */
  shortLabel?: string;
  /** Chamado no clique e no Enter; não roda com o item desabilitado. */
  onSelect: () => void;
}
```

Tipos do kit citados: [NavItemBase](https://geminexus.github.io/Reactify/api/tipos/NavItemBase.md), [NavItemIcons](https://geminexus.github.io/Reactify/api/tipos/NavItemIcons.md).

## Citado pelos tipos

[NavChildGroup](https://geminexus.github.io/Reactify/api/tipos/NavChildGroup.md), [NavChildItem](https://geminexus.github.io/Reactify/api/tipos/NavChildItem.md), [NavItem](https://geminexus.github.io/Reactify/api/tipos/NavItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavAction.json](https://geminexus.github.io/Reactify/api/types/NavAction.json).
