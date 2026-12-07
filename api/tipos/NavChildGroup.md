# NavChildGroup

Grupo dentro de um grupo (o terceiro nível): sem ícone e só com links, que
não descem mais. Abre como o grupo de cima: painel embaixo no acordeão e
submenu ao lado no flyout. Não navega; fica ativo quando um filho é a
página aberta.

```tsx
import type { NavChildGroup } from "@geminexus/reactify";
```

## Definição

```ts
interface NavChildGroup {
  id: string;
  label: string;
  badge?: number;
  children: ReadonlyArray<NavChildLink>;
  /** Vai no botão que abre o grupo. */
  "data-testid"?: string;
}
```

Tipos do kit citados: [NavChildLink](https://geminexus.github.io/Reactify/api/tipos/NavChildLink.md).

## Citado pelos tipos

[NavChildItem](https://geminexus.github.io/Reactify/api/tipos/NavChildItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavChildGroup.json](https://geminexus.github.io/Reactify/api/types/NavChildGroup.json).
