# ColumnConfig

Uma coluna da `DataTable`. Sem `type`, é texto. O tipo dá o desenho e as
regras de ordem, filtro e busca do motor de dados (`DataField`): texto
filtra por trecho e ordena pelo locale; número e data, pelo valor;
`status`, pela ordem das chaves do mapa.

```tsx
import type { ColumnConfig } from "@geminexus/reactify";
```

## Definição

```ts
type ColumnConfig<R> =
  | (ColumnBase<R> & {
      /** Texto (o padrão), cortado com tooltip quando não cabe. */
      type?: "text";
      /** Destino da linha: o texto vira link pelo `linkRenderer` do `KitProvider`. */
      href?: (row: R) => string | undefined;
    })
  | (ColumnBase<R> & {
      type: "status";
      /**
       * Aparência de cada valor (rótulo, cor, ícone), desenhada como carimbo
       * do `Chip`. A ordem das chaves é a ordem de ordenação (declare da mais
       * grave à mais leve, por exemplo). Valor fora do mapa lança erro e
       * derruba a tabela inteira. Declare o mapa com
       * `satisfies Record<OrderStatus, ChipAppearance>` (`OrderStatus` é a
       * união dos valores da coluna): um valor novo sem aparência vira erro de
       * tipo, não erro na tela.
       */
      statuses: Record<string, ChipAppearance>;
    })
  | (ColumnBase<R> & {
      type: "date";
      /** Dia e hora (`datetime`, o padrão), só o dia (`date`) ou só a hora (`time`). */
      format?: DateFormat;
    })
  | (ColumnBase<R> & {
      type: "number";
      /** Formato do número (padrão `integer`). */
      format?: NumberFormat;
      /**
       * A moeda da coluna em `format: "currency"` (código ISO), quando difere
       * da `currency` do `KitProvider`. Em função, a moeda de cada linha: a
       * tabela de faturas em várias moedas. O total do `footer` usa a moeda
       * fixa; com função, sai na do provider (some as linhas por moeda no app).
       *
       * @example
       * { id: "amount", header: "Valor", type: "number", format: "currency", currency: (invoice) => invoice.currency }
       */
      currency?: string | ((row: R) => string | undefined);
      /** Casas fixas em `decimal` e `percent`: um inteiro de 0 a 20. */
      fractionDigits?: number;
    })
  | (ColumnBase<R> & { type: "actions"; actions: (row: R) => ActionConfig[] })
  | (ColumnBase<R> & {
      /**
       * Coluna sem semântica de tipo: ordena só com `accessor` ou `sort` e
       * filtra por igualdade. Para só trocar o desenho de uma coluna de
       * texto, número, data ou estado, use `cell` nela.
       */
      type: "custom";
      cell: (row: R) => ReactNode;
    });
```

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ChipAppearance](https://geminexus.github.io/Reactify/api/tipos/ChipAppearance.md), [ColumnBase](https://geminexus.github.io/Reactify/api/tipos/ColumnBase.md), [DateFormat](https://geminexus.github.io/Reactify/api/tipos/DateFormat.md), [NumberFormat](https://geminexus.github.io/Reactify/api/tipos/NumberFormat.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `columns`

## Citado pelos tipos

[DataTableHeaderColumn](https://geminexus.github.io/Reactify/api/tipos/DataTableHeaderColumn.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ColumnConfig.json](https://geminexus.github.io/Reactify/api/types/ColumnConfig.json).
