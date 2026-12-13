# DataTableHeaderCellVars

O que o slot `headerCell` recebe.

```tsx
import type { DataTableHeaderCellVars } from "@geminexus/reactify";
```

## Definição

```ts
interface DataTableHeaderCellVars {
  column: DataTableHeaderColumn;
  /** O conteúdo padrão: o `header` da coluna (a `hint` fica do kit, ao lado). */
  children: ReactNode;
  /** A ordem atual por esta coluna. */
  sorted: false | "asc" | "desc";
}
```

Tipos do kit citados: [DataTableHeaderColumn](https://geminexus.github.io/Reactify/api/tipos/DataTableHeaderColumn.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `slots.headerCell`

## Citado pelos tipos

[DataTableSlots](https://geminexus.github.io/Reactify/api/tipos/DataTableSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DataTableHeaderCellVars.json](https://geminexus.github.io/Reactify/api/types/DataTableHeaderCellVars.json).
