# TableState

Estado de uma tabela; é o que o app consumidor liga à URL, se quiser. É o
`CollectionState` do motor de dados: no modo cliente, a chave de
`filters` é o `id` da coluna que filtra.

```tsx
import type { TableState } from "@geminexus/reactify";
```

## Definição

```ts
type TableState = CollectionState;
```

Tipos do kit citados: [CollectionState](https://geminexus.github.io/Reactify/api/tipos/CollectionState.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `state`, `defaultState`, `onStateChange`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TableState.json](https://geminexus.github.io/Reactify/api/types/TableState.json).
