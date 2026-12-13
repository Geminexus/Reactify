# PopoverProps

As props do `Popover`: as próprias e as nativas de `div`, que vão ao painel
(a raiz, em portal), com a `ref`.

```tsx
import type { PopoverProps } from "@geminexus/reactify";
```

## Definição

```ts
interface PopoverProps
  extends Omit<ComponentPropsWithRef<"div">, keyof PopoverOwnProps | "children">, PopoverOwnProps {}
```

Tipos do kit citados: [PopoverOwnProps](https://geminexus.github.io/Reactify/api/tipos/PopoverOwnProps.md).

## Citado pelos tipos

[FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PopoverProps.json](https://geminexus.github.io/Reactify/api/types/PopoverProps.json).
