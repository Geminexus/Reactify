# AppBarMenuButtonVars

O que o slot `menuButton` recebe: o estado da drawer `start` do shell.

```tsx
import type { AppBarMenuButtonVars } from "@geminexus/reactify";
```

## Definição

```ts
interface AppBarMenuButtonVars {
  open: boolean;
  setOpen: (open: boolean) => void;
}
```

## Usado em

- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `slots`, `slots.menuButton`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AppBarMenuButtonVars.json](https://geminexus.github.io/Reactify/api/types/AppBarMenuButtonVars.json).
