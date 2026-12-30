# DrawerBackdrop

O fundo da temporária: `screen` escurece e desfoca a tela toda; `content`,
só o conteúdo (a `start` permanente ou rail do `AppShell` fica nítida e
clicável por cima); `none` não desenha fundo.

```tsx
import type { DrawerBackdrop } from "@geminexus/reactify";
```

## Definição

```ts
type DrawerBackdrop = "screen" | "content" | "none";
```

## Usado em

- [Drawer](https://geminexus.github.io/Reactify/api/Drawer.md): `backdrop`

## Citado pelos tipos

[DrawerProps](https://geminexus.github.io/Reactify/api/tipos/DrawerProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DrawerBackdrop.json](https://geminexus.github.io/Reactify/api/types/DrawerBackdrop.json).
