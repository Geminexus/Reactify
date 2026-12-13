# CardSlotProps

A subpeça do kit que o cartão desenha, para o `slotProps`. Soma às props do
cartão e vence os padrões do `Progress`.

```tsx
import type { CardSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface CardSlotProps {
  /**
   * A barra do `loading`: `size`, `color`, `className` e `classNames` (as
   * partes do `Progress`).
   */
  progress: {
    size?: ProgressSize;
    color?: KitColor;
    className?: string;
    classNames?: ClassNames<ProgressPart>;
  };
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [ProgressPart](https://geminexus.github.io/Reactify/api/tipos/ProgressPart.md), [ProgressSize](https://geminexus.github.io/Reactify/api/tipos/ProgressSize.md).

## Usado em

- [Card](https://geminexus.github.io/Reactify/api/Card.md): `slotProps`

## Citado pelos tipos

[CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CardSlotProps.json](https://geminexus.github.io/Reactify/api/types/CardSlotProps.json).
