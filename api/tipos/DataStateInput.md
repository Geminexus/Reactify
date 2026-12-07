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
  data?: T;
  /** O erro como veio; o kit só lê `status`/`problem.status` e `detail`/`problem.detail`. */
  error?: unknown;
  /** Nova busca em andamento (com ou sem dado em tela). Padrão: `false`. */
  isFetching?: boolean;
  /** Sem ele, o erro não oferece "Tentar de novo". */
  refetch?: () => unknown;
}
```

Tipos do kit citados: [DataStatus](https://geminexus.github.io/Reactify/api/tipos/DataStatus.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `query`
- [List](https://geminexus.github.io/Reactify/api/List.md): `query`
- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `query`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DataStateInput.json](https://geminexus.github.io/Reactify/api/types/DataStateInput.json).
