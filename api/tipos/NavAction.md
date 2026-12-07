# NavAction

Item que executa algo em vez de navegar (sair, trocar de conta): um
`button` na lista e no rail. A `BottomNav` só mostra links `mobile`.

```tsx
import type { NavAction } from "@geminexus/reactify";
```

## Definição

```ts
interface NavAction {
  type: "action";
  id: string;
  label: string;
  icon?: ReactNode;
  /** Chamado no clique e no Enter. */
  onSelect: () => void;
  /** Vai no `<button>` da ação. */
  "data-testid"?: string;
}
```

## Citado pelos tipos

[NavItem](https://geminexus.github.io/Reactify/api/tipos/NavItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavAction.json](https://geminexus.github.io/Reactify/api/types/NavAction.json).
