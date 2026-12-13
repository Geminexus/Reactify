# TabsSlotProps

As subpeças do kit que as Tabs desenham, para o `slotProps`.

```tsx
import type { TabsSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface TabsSlotProps {
  /** Os botões de rolar das pontas (só quando a lista estoura). */
  scrollButton: Pick<ButtonProps, "variant" | "color" | "rounded" | "className" | "classNames">;
  /** A dica do motivo da aba desabilitada. */
  tooltip: ReasonTooltipProps;
}
```

Tipos do kit citados: [ButtonProps](https://geminexus.github.io/Reactify/api/tipos/ButtonProps.md), [ReasonTooltipProps](https://geminexus.github.io/Reactify/api/tipos/ReasonTooltipProps.md).

## Usado em

- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `slotProps`

## Citado pelos tipos

[TabsOwnProps](https://geminexus.github.io/Reactify/api/tipos/TabsOwnProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TabsSlotProps.json](https://geminexus.github.io/Reactify/api/types/TabsSlotProps.json).
