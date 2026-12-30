# NavConfig

A config única da navegação do app, lida pela Drawer e pela BottomNav. Só
itens navegáveis: o filtro por permissão é de quem monta a config.

```tsx
import type { NavConfig } from "@geminexus/reactify";
```

## Definição

```ts
type NavConfig = ReadonlyArray<NavSection>;
```

Tipos do kit citados: [NavSection](https://geminexus.github.io/Reactify/api/tipos/NavSection.md).

## Usado em

- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `nav`
- [AppShell](https://geminexus.github.io/Reactify/api/AppShell.md): `nav`
- [BottomNav](https://geminexus.github.io/Reactify/api/BottomNav.md): `nav`
- [Drawer](https://geminexus.github.io/Reactify/api/Drawer.md): `nav`
- [NavList](https://geminexus.github.io/Reactify/api/NavList.md): `nav`

## Citado pelos tipos

[DrawerProps](https://geminexus.github.io/Reactify/api/tipos/DrawerProps.md), [NavListProps](https://geminexus.github.io/Reactify/api/tipos/NavListProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavConfig.json](https://geminexus.github.io/Reactify/api/types/NavConfig.json).
