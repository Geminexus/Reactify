# ListItemDomProps

Props do `li` de cada item da List: eventos, `data-*`, `aria-*`, `className`, `style`.

```tsx
import type { ListItemDomProps } from "@geminexus/reactify";
```

## Definição

```ts
type ListItemDomProps = Omit<
  HTMLAttributes<HTMLLIElement>,
  "children" | "onClick" | "ref" | "value"
> & { [key: `data-${string}`]: string | undefined };
```

## Usado em

- [List](https://geminexus.github.io/Reactify/api/List.md): `itemProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ListItemDomProps.json](https://geminexus.github.io/Reactify/api/types/ListItemDomProps.json).
