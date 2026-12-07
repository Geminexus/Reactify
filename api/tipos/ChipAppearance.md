# ChipAppearance

Como um estado aparece: rótulo, papel da cor, ícone e se está em andamento.

```tsx
import type { ChipAppearance } from "@geminexus/reactify";
```

## Definição

```ts
interface ChipAppearance {
  label: string;
  color: KitColor;
  icon?: ReactNode;
  loading?: boolean;
}
```

Tipos do kit citados: [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md).

## Citado pelos tipos

[ColumnConfig](https://geminexus.github.io/Reactify/api/tipos/ColumnConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipAppearance.json](https://geminexus.github.io/Reactify/api/types/ChipAppearance.json).
