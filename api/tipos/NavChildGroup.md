# NavChildGroup

Grupo dentro de um grupo (o terceiro nível): sem ícone, com links e ações,
que não descem mais. Abre como o grupo de cima: painel embaixo no acordeão e
submenu ao lado no flyout. Não navega; fica ativo quando um filho é a
página aberta.

```tsx
import type { NavChildGroup } from "@geminexus/reactify";
```

## Definição

```ts
interface NavChildGroup extends NavItemBase {
  children: ReadonlyArray<NavChildLink | NavAction>;
}
```

Tipos do kit citados: [NavAction](https://geminexus.github.io/Reactify/api/tipos/NavAction.md), [NavChildLink](https://geminexus.github.io/Reactify/api/tipos/NavChildLink.md), [NavItemBase](https://geminexus.github.io/Reactify/api/tipos/NavItemBase.md).

## Citado pelos tipos

[NavChildItem](https://geminexus.github.io/Reactify/api/tipos/NavChildItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavChildGroup.json](https://geminexus.github.io/Reactify/api/types/NavChildGroup.json).
