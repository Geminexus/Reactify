# SelectionIds

Os ids marcados: internos (sem `selected`) ou do app (com `selected`).

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type SelectionIds =
  | {
      /**
       * Seleção controlada: o que aparece marcado. O kit só chama
       * `onSelectedChange` com os próximos ids; sem o app atualizar, nada
       * muda na tela. No `single`, mais de um id é erro (lança).
       */
      selected: readonly string[];
      onSelectedChange: (ids: string[]) => void;
    }
  | {
      selected?: undefined;
      /** Avisa os ids marcados a cada mudança (a seleção fica na tabela). */
      onSelectedChange?: (ids: string[]) => void;
    };
```

## Citado pelos tipos

[DataTableSelection](https://geminexus.github.io/Reactify/api/tipos/DataTableSelection.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SelectionIds.json](https://geminexus.github.io/Reactify/api/types/SelectionIds.json).
