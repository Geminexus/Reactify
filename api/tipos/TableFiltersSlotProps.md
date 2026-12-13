# TableFiltersSlotProps

As subpeças do kit que os filtros desenham, para o `slotProps`. Somam ao que
a peça passa por dentro e vencem os padrões da chave da subpeça.

```tsx
import type { TableFiltersSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface TableFiltersSlotProps {
  /**
   * O cartão próprio dos filtros: `variant`, `density`, `className` e
   * `classNames` (as partes do `Card`). Vence o `variant` e o `density` da
   * peça. Dentro de um `Card` não há cartão próprio: ignorado.
   */
  card: Pick<CardProps, "variant" | "density" | "className" | "classNames">;
  /**
   * O painel do modo `collapse` (o `Dialog` aberto pelo botão "Filtros"):
   * `size`, `mobile`, `fullscreen`, `className` e `classNames` (as partes do
   * `Dialog`). O título, o corpo e as ações seguem do kit.
   */
  dialog: TableFiltersDialogProps;
  /**
   * Cada pílula de filtro aplicado: `variant`, `color`, `density`, `className`
   * e `classNames` (as partes do `Chip`). Vence o ajuste do quadro tonal.
   */
  chip: Pick<ChipProps, "color" | "density" | "className" | "classNames"> & {
    /** O estilo da pílula; `plain` não vale no chip estático. */
    variant?: Exclude<ChipVariant, "plain">;
  };
  /**
   * O botão "Limpar filtros" (base `plain` e `neutral`): `variant`, `color`,
   * `className` e `classNames` (as partes do `Button`).
   */
  clearButton: Pick<ButtonProps, "variant" | "color" | "className" | "classNames">;
}
```

Tipos do kit citados: [ButtonProps](https://geminexus.github.io/Reactify/api/tipos/ButtonProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [ChipProps](https://geminexus.github.io/Reactify/api/tipos/ChipProps.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [TableFiltersDialogProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersDialogProps.md).

## Usado em

- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `slotProps`

## Citado pelos tipos

[TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TableFiltersSlotProps.json](https://geminexus.github.io/Reactify/api/types/TableFiltersSlotProps.json).
