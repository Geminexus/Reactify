# DataTableSlotProps

As subpeças do kit que a `DataTable` desenha, para o `slotProps`. Somam ao
que a tabela passa por dentro e vencem os padrões da chave da subpeça.

```tsx
import type { DataTableSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface DataTableSlotProps {
  /** A área do fim da rolagem infinita (a parte `end`), como o `slotProps.end` da `List`. */
  end: ListSlotProps["end"];
  /** A paginação do rodapé: `layout`, `siblings`, `boundaries`, `showEdges`, `density`, `rounded`, classes e `slots`. */
  pagination: Pick<
    PaginationProps,
    | "layout"
    | "siblings"
    | "boundaries"
    | "showEdges"
    | "density"
    | "rounded"
    | "className"
    | "classNames"
    | "slots"
  >;
  /** O menu de ações de cada linha (coluna `actions`): `rounded`, `className`, `classNames`. */
  actionMenu: Pick<ActionMenuProps, "rounded" | "className" | "classNames">;
  /** As ações em lote (`ActionBar` da faixa): `variant`, classes e `slotProps`. */
  bulkBar: Pick<ActionBarProps, "variant" | "className" | "classNames" | "slotProps">;
  /** O selo das colunas `status` (`Chip`): `variant`, `density`, `className`, `classNames`. */
  statusChip: Pick<ChipProps, "density" | "className" | "classNames"> & {
    /** O estilo do selo (o padrão é `stamp`); `plain` não vale no chip estático. */
    variant?: Exclude<ChipVariant, "plain">;
  };
  /** O texto cortado das colunas de texto (`TruncatedText`): `lines`, `className`, `classNames`. */
  truncatedText: Pick<TruncatedTextProps, "lines" | "className" | "classNames">;
  /** Os filtros acima da tabela (`TableFilters`); somam ao `filterOptions`. */
  tableFilters: Pick<
    TableFiltersProps<FieldValues>,
    "collapse" | "fieldColumns" | "slots" | "slotProps" | "className" | "classNames"
  >;
  /** A barra de "atualizando" sob o cabeçalho (`Progress`): `color`, `className`, `classNames`. */
  progress: Pick<ProgressProps, "color" | "className" | "classNames">;
  /** O carregando, vazio e erro (`QueryState`): `skeleton`, `slots`, `error`, `errorMessage` e classes. */
  queryState: Pick<
    QueryStateProps<unknown>,
    "skeleton" | "slots" | "error" | "errorMessage" | "className" | "classNames"
  >;
}
```

Tipos do kit citados: [ActionBarProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarProps.md), [ActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuProps.md), [ChipProps](https://geminexus.github.io/Reactify/api/tipos/ChipProps.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [ListSlotProps](https://geminexus.github.io/Reactify/api/tipos/ListSlotProps.md), [PaginationProps](https://geminexus.github.io/Reactify/api/tipos/PaginationProps.md), [ProgressProps](https://geminexus.github.io/Reactify/api/tipos/ProgressProps.md), [QueryStateProps](https://geminexus.github.io/Reactify/api/tipos/QueryStateProps.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md), [TruncatedTextProps](https://geminexus.github.io/Reactify/api/tipos/TruncatedTextProps.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `slotProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DataTableSlotProps.json](https://geminexus.github.io/Reactify/api/types/DataTableSlotProps.json).
