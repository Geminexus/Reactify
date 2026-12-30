# ButtonProps

As props do Button sem `href`: o tamanho (com `icon`, exige `aria-label`:
sem ele, não compila) e as props e o `ref` de `<button>`.

```tsx
import type { ButtonProps } from "@geminexus/reactify";
```

## Definição

```ts
type ButtonProps = (TextButtonProps | IconButtonProps) & ButtonElementProps;
```

Tipos do kit citados: [ButtonElementProps](https://geminexus.github.io/Reactify/api/tipos/ButtonElementProps.md), [IconButtonProps](https://geminexus.github.io/Reactify/api/tipos/IconButtonProps.md), [TextButtonProps](https://geminexus.github.io/Reactify/api/tipos/TextButtonProps.md).

## Citado pelos tipos

[ActionButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/ActionButtonSlotProps.md), [ActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuProps.md), [CarouselButtonProps](https://geminexus.github.io/Reactify/api/tipos/CarouselButtonProps.md), [ConfirmationSlotProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlotProps.md), [FormButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormButtonSlotProps.md), [ScrollRowButtonProps](https://geminexus.github.io/Reactify/api/tipos/ScrollRowButtonProps.md), [StepperButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/StepperButtonSlotProps.md), [TableFiltersSlotProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersSlotProps.md), [TabsSlotProps](https://geminexus.github.io/Reactify/api/tipos/TabsSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ButtonProps.json](https://geminexus.github.io/Reactify/api/types/ButtonProps.json).
