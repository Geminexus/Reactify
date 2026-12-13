# ChipGroupChipSlotVars

As variáveis do slot `chip` (o chip inteiro).

```tsx
import type { ChipGroupChipSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface ChipGroupChipSlotVars {
  item: ChipGroupItem;
  /** Escolhido (marcado). */
  pressed: boolean;
  /** Bloqueado (`disabled` do item, com ou sem motivo, ou do grupo). */
  disabled: boolean;
  /**
   * As props do botão do chip (papel, `aria-pressed`, foco das setas, clique,
   * nome, `itemProps`): o desenho próprio as espalha no seu `<button>` para
   * seguir marcando e navegando como o do kit.
   */
  props: ComponentProps<"button">;
}
```

Tipos do kit citados: [ChipGroupItem](https://geminexus.github.io/Reactify/api/tipos/ChipGroupItem.md).

## Usado em

- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `slots`, `slots.chip`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipGroupChipSlotVars.json](https://geminexus.github.io/Reactify/api/types/ChipGroupChipSlotVars.json).
