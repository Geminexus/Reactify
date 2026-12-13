# DataTableSlots

Os slots da `DataTable`: `summary` e `pageInfo` (os textos do topo e do
rodapé) e `headerCell`, o desenho de todo cabeçalho de coluna. O
`headerCell` recebe o conteúdo padrão (`children`, o `header`) e a coluna;
o botão de ordenar, o indicador de ordem e a `hint` seguem do kit em volta.
Aceita padrão pelo `KitDefaults.DataTable`.

```tsx
import type { DataTableSlots } from "@geminexus/reactify";
```

## Definição

```ts
type DataTableSlots = TableTextSlots &
  Slots<{
    headerCell: DataTableHeaderCellVars;
    /** O fim da rolagem infinita (`onEndReached`), como o `end` da `List`. */
    end: ListEndSlotVars;
  }>;
```

Tipos do kit citados: [DataTableHeaderCellVars](https://geminexus.github.io/Reactify/api/tipos/DataTableHeaderCellVars.md), [ListEndSlotVars](https://geminexus.github.io/Reactify/api/tipos/ListEndSlotVars.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TableTextSlots](https://geminexus.github.io/Reactify/api/tipos/TableTextSlots.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `slots`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DataTableSlots.json](https://geminexus.github.io/Reactify/api/types/DataTableSlots.json).
