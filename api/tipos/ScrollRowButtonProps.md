# ScrollRowButtonProps

As props do `Button` que a seta aceita: as de estilo e as nativas do
`button`. A fileira guarda `size` ("icon"), `onClick`, `aria-label`,
`aria-controls`, `tabIndex` e o ícone.

```tsx
import type { ScrollRowButtonProps } from "@geminexus/reactify";
```

## Definição

```ts
type ScrollRowButtonProps = Partial<
  Pick<ButtonProps, "variant" | "color" | "rounded" | "className" | "classNames">
> &
  Omit<
    ComponentProps<"button">,
    "onClick" | "children" | "aria-label" | "aria-controls" | "tabIndex" | "color" | "disabled"
  >;
```

Tipos do kit citados: [ButtonProps](https://geminexus.github.io/Reactify/api/tipos/ButtonProps.md).

## Citado pelos tipos

[ScrollRowSlotProps](https://geminexus.github.io/Reactify/api/tipos/ScrollRowSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ScrollRowButtonProps.json](https://geminexus.github.io/Reactify/api/types/ScrollRowButtonProps.json).
