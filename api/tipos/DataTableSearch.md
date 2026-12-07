# DataTableSearch

A busca da `DataTable`: `true` liga com o padrão (procura nas colunas de
texto, sem caixa nem acento, por trecho). `keys` troca onde procura (o `id`
de uma coluna ou uma propriedade do item) e `match`, como casa (recebe o
texto e a busca crus).

```tsx
import type { DataTableSearch } from "@geminexus/reactify";
```

## Definição

```ts
type DataTableSearch =
  | boolean
  | {
      placeholder?: string;
      keys?: readonly string[];
      match?: (text: string, query: string) => boolean;
    };
```

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `search`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DataTableSearch.json](https://geminexus.github.io/Reactify/api/types/DataTableSearch.json).
