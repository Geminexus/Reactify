# NavItemDomProps

Props do elemento interativo do item (o link ou o botão).

```tsx
import type { NavItemDomProps } from "@geminexus/reactify";
```

## Definição

```ts
type NavItemDomProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  [key: `data-${string}`]: string | undefined;
};
```

## Citado pelos tipos

[NavItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/NavItemPropsFn.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavItemDomProps.json](https://geminexus.github.io/Reactify/api/types/NavItemDomProps.json).
