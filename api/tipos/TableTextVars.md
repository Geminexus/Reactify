# TableTextVars

O que os slots de texto da `DataTable` recebem. `from` e `to` são o
intervalo da página (a partir de 1) e `total`, as linhas depois dos
filtros. `selected` é o conjunto efetivo da seleção (ver
`DataTableSelection`). `filters` conta as chaves de `state.filters` não
vazias, mais um com busca (`state.search`); o contador do botão de filtros do painel conta só as do painel, e
os dois números podem diferir.

```tsx
import type { TableTextVars } from "@geminexus/reactify";
```

## Definição

```ts
interface TableTextVars {
  from: number;
  to: number;
  total: number;
  page: number;
  pageCount: number;
  selected: number;
  filters: number;
}
```

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `slots.summary`, `slots.pageInfo`

## Citado pelos tipos

[TableTextSlots](https://geminexus.github.io/Reactify/api/tipos/TableTextSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TableTextVars.json](https://geminexus.github.io/Reactify/api/types/TableTextVars.json).
