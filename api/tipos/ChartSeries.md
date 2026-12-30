# ChartSeries

Uma série dos gráficos de barras e de linha.

```tsx
import type { ChartSeries } from "@geminexus/reactify";
```

## Definição

```ts
interface ChartSeries<T> {
  /**
   * Chave estável da série. Sem `getValue`, é também o nome do campo do item
   * que guarda o valor (`{ key: "receita" }` lê `item.receita`).
   */
  key: string;
  /** O nome da série na legenda, na dica e na tabela. */
  label: string;
  /** Um tom do kit ou uma cor CSS. Padrão: a próxima da paleta do kit. */
  color?: KitColor | undefined;
  /** O valor da série no item, quando não é um campo com o nome da `key`. */
  getValue?: ((item: T) => number | null | undefined) | undefined;
}
```

Tipos do kit citados: [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md).

## Usado em

- [BarChart](https://geminexus.github.io/Reactify/api/BarChart.md): `series`
- [LineChart](https://geminexus.github.io/Reactify/api/LineChart.md): `series`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChartSeries.json](https://geminexus.github.io/Reactify/api/types/ChartSeries.json).
