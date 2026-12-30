# LegendEntry

Um item da legenda.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface LegendEntry {
  key: string;
  label: string;
  color: string;
  /** Escondida pelo clique na legenda. */
  hidden?: boolean;
  /** O valor ao lado do rótulo (na rosca). */
  detail?: string | undefined;
}
```

## Citado pelos tipos

[ChartLegendSlotVars](https://geminexus.github.io/Reactify/api/tipos/ChartLegendSlotVars.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/LegendEntry.json](https://geminexus.github.io/Reactify/api/types/LegendEntry.json).
