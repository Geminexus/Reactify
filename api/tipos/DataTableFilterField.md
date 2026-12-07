# DataTableFilterField

Um campo de filtro da `DataTable`: o `name` é a chave em `state.filters`.
Sem `filter`, a chave é o `id` de uma coluna e vale a regra do tipo dela
(filtro sem coluna é ignorado, com aviso em dev).

Aqui `filter` é o filtro das linhas: no `autocomplete`, ele toma o lugar do
`filter` das opções do campo, que a tabela não aceita (o padrão do campo,
por trecho sem caixa nem acento, continua valendo).

```tsx
import type { DataTableFilterField } from "@geminexus/reactify";
```

## Definição

```ts
type DataTableFilterField<R> = DistributiveOmit<FilterFieldConfig, "filter"> & {
  /**
   * Vence a regra padrão; com ele, a chave não precisa de coluna.
   *
   * @example
   * { type: "number", name: "below", label: "Estoque abaixo de", filter: (p, v) => p.stock < Number(v) }
   */
  filter?: (item: R, value: unknown) => boolean;
};
```

Tipos do kit citados: [DistributiveOmit](https://geminexus.github.io/Reactify/api/tipos/DistributiveOmit.md), [FilterFieldConfig](https://geminexus.github.io/Reactify/api/tipos/FilterFieldConfig.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `filterFields`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DataTableFilterField.json](https://geminexus.github.io/Reactify/api/types/DataTableFilterField.json).
