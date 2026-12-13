# DataTableHeaderColumn

A coluna como o slot `headerCell` a recebe: o recorte sem o tipo da linha
(o mesmo slot serve a toda tabela, inclusive no `KitDefaults`).

```tsx
import type { DataTableHeaderColumn } from "@geminexus/reactify";
```

## Definição

```ts
type DataTableHeaderColumn = Pick<
  ColumnConfig<unknown>,
  "id" | "header" | "textValue" | "hint" | "type" | "priority"
>;
```

Tipos do kit citados: [ColumnConfig](https://geminexus.github.io/Reactify/api/tipos/ColumnConfig.md).

## Citado pelos tipos

[DataTableHeaderCellVars](https://geminexus.github.io/Reactify/api/tipos/DataTableHeaderCellVars.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DataTableHeaderColumn.json](https://geminexus.github.io/Reactify/api/types/DataTableHeaderColumn.json).
