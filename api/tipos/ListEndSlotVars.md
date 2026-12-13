# ListEndSlotVars

O que o slot `end` da `List` recebe (o fim da rolagem infinita).

```tsx
import type { ListEndSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface ListEndSlotVars {
  /** Carregando a próxima parte (`loadingMore`). */
  loadingMore: boolean;
  /** O erro da próxima parte (`loadMoreError`); `undefined` sem erro. O texto sai do `errorDetail`. */
  error: unknown;
  /**
   * Pede a próxima parte (chama o `onEndReached`): o "Tentar de novo" e o
   * "Carregar mais". Chamado com o foco na área do fim, o kit leva o foco,
   * quando a carga termina, ao primeiro item novo (ou à lista; com erro de
   * novo, ao primeiro botão da área).
   */
  retry: () => void;
  /** Há mais itens (`hasMore`). */
  hasMore: boolean;
}
```

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `slots.end`
- [List](https://geminexus.github.io/Reactify/api/List.md): `slots.end`

## Citado pelos tipos

[DataTableSlots](https://geminexus.github.io/Reactify/api/tipos/DataTableSlots.md), [ListSlots](https://geminexus.github.io/Reactify/api/tipos/ListSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ListEndSlotVars.json](https://geminexus.github.io/Reactify/api/types/ListEndSlotVars.json).
