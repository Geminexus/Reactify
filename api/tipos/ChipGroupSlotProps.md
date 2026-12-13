# ChipGroupSlotProps

A subpeça do kit que o grupo desenha, para o `slotProps`. Soma às props do
grupo e vence os padrões do `Chip`.

```tsx
import type { ChipGroupSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ChipGroupSlotProps {
  /**
   * Cada chip: `variant` (o solto), `color` (o marcado), `density`,
   * `className` e `classNames` (as partes do `Chip`).
   */
  chip: {
    variant?: ChipVariant;
    color?: KitColor;
    density?: Responsive<KitDensity>;
    size?: Responsive<ChipSize>;
    className?: string;
    classNames?: ClassNames<ChipPart, ChipClassState>;
  };
}
```

Tipos do kit citados: [ChipClassState](https://geminexus.github.io/Reactify/api/tipos/ChipClassState.md), [ChipPart](https://geminexus.github.io/Reactify/api/tipos/ChipPart.md), [ChipSize](https://geminexus.github.io/Reactify/api/tipos/ChipSize.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Usado em

- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `slotProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipGroupSlotProps.json](https://geminexus.github.io/Reactify/api/types/ChipGroupSlotProps.json).
