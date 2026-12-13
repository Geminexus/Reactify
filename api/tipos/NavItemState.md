# NavItemState

O estado do item, que o `itemProps` recebe.

```tsx
import type { NavItemState } from "@geminexus/reactify";
```

## Definição

```ts
interface NavItemState {
  /** A página aberta (o grupo, quando contém a página aberta). */
  active: boolean;
  disabled: boolean;
  /** 1: item da seção; 2: filho de grupo; 3: filho de grupo de dentro de grupo. */
  level: 1 | 2 | 3;
}
```

## Citado pelos tipos

[NavItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/NavItemPropsFn.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavItemState.json](https://geminexus.github.io/Reactify/api/types/NavItemState.json).
