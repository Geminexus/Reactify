# AppShellLayout

Ordem das regiões: `appBarFirst` põe a app bar e o footer na largura toda,
com as drawers entre eles; `drawerFirst` põe as drawers na altura toda, com
a app bar, o `main` e o footer na coluna do meio.

```tsx
import type { AppShellLayout } from "@geminexus/reactify";
```

## Definição

```ts
type AppShellLayout = "appBarFirst" | "drawerFirst";
```

## Usado em

- [AppShell](https://geminexus.github.io/Reactify/api/AppShell.md): `layout`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AppShellLayout.json](https://geminexus.github.io/Reactify/api/types/AppShellLayout.json).
