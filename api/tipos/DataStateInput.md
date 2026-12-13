# DataStateInput

O mínimo que o kit lê de uma busca. O resultado do TanStack Query já serve,
sem adaptador; para outra biblioteca, mapeie estes campos.

```tsx
import type { DataStateInput } from "@geminexus/reactify";
```

## Definição

```ts
interface DataStateInput<T> {
  status: DataStatus;
  /**
   * O dado; aceita `undefined` explícito (o `data: T | undefined` do
   * `useQuery` com `exactOptionalPropertyTypes`).
   */
  data?: T | undefined;
  /** O erro como veio; o kit só lê `status`/`problem.status` e `detail`/`problem.detail`. */
  error?: unknown;
  /** Nova busca em andamento (com ou sem dado em tela). Padrão: `false`. */
  isFetching?: boolean | undefined;
  /**
   * O dado em tela é o de antes, mantido enquanto o novo chega (o
   * `placeholderData: keepPreviousData` do TanStack Query). O conteúdo leva
   * `data-placeholder`; a marca "Atualizando" segue por cima, sem empurrar nada.
   */
  isPlaceholderData?: boolean | undefined;
  /** Sem ele, o erro não oferece "Tentar de novo". */
  refetch?: (() => unknown) | undefined;
}
```

Tipos do kit citados: [DataStatus](https://geminexus.github.io/Reactify/api/tipos/DataStatus.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `query`
- [List](https://geminexus.github.io/Reactify/api/List.md): `query`
- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `query`

## Citado pelos tipos

[QueryStateProps](https://geminexus.github.io/Reactify/api/tipos/QueryStateProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DataStateInput.json](https://geminexus.github.io/Reactify/api/types/DataStateInput.json).
