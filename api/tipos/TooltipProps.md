# TooltipProps

As props do `Tooltip`: as próprias e as nativas de `div`, que vão ao balão
(a raiz, em portal), com a `ref`. O `children` é o elemento que abre a dica.

```tsx
import type { TooltipProps } from "@geminexus/reactify";
```

## Definição

```ts
interface TooltipProps
  extends Omit<ComponentPropsWithRef<"div">, keyof TooltipOwnProps>, TooltipOwnProps {}
```

Tipos do kit citados: [TooltipOwnProps](https://geminexus.github.io/Reactify/api/tipos/TooltipOwnProps.md).

## Citado pelos tipos

[ReasonTooltipProps](https://geminexus.github.io/Reactify/api/tipos/ReasonTooltipProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TooltipProps.json](https://geminexus.github.io/Reactify/api/types/TooltipProps.json).
