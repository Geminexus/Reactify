# CarouselButtonProps

As props do `Button` que a seta e o botão de pausa aceitam: as de estilo e
as nativas do `button`. O carrossel guarda `size` ("icon"), `onClick`, o
nome acessível, o `aria-controls` e o ícone.

```tsx
import type { CarouselButtonProps } from "@geminexus/reactify";
```

## Definição

```ts
type CarouselButtonProps = Partial<
  Pick<ButtonProps, "variant" | "color" | "rounded" | "className" | "classNames">
> &
  Omit<
    ComponentProps<"button">,
    "onClick" | "children" | "aria-label" | "aria-controls" | "color" | "disabled"
  >;
```

Tipos do kit citados: [ButtonProps](https://geminexus.github.io/Reactify/api/tipos/ButtonProps.md).

## Citado pelos tipos

[CarouselSlotProps](https://geminexus.github.io/Reactify/api/tipos/CarouselSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CarouselButtonProps.json](https://geminexus.github.io/Reactify/api/types/CarouselButtonProps.json).
