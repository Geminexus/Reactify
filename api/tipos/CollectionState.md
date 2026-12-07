# CollectionState

O estado de uma coleção (lista ou tabela): página, tamanho, ordem, filtros e
busca. É o que o app liga à URL, se quiser.

```tsx
import type { CollectionState } from "@geminexus/reactify";
```

## Definição

```ts
interface CollectionState {
  /** Página atual, a partir de 1. */
  page: number;
  pageSize: number;
  sort?: { id: string; desc: boolean };
  /** Os valores dos filtros pela chave (o `id` do campo, ou a propriedade do item). */
  filters: Record<string, unknown>;
  /** Texto da busca. */
  search?: string;
}
```

## Citado pelos tipos

[TableState](https://geminexus.github.io/Reactify/api/tipos/TableState.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CollectionState.json](https://geminexus.github.io/Reactify/api/types/CollectionState.json).
