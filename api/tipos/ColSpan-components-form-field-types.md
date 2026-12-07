# ColSpan

Largura do campo na grade de 12 colunas. No `colSpan`, o número vale a
partir de `md` (abaixo, a linha inteira); o objeto dá um valor por breakpoint
(`{ base: 12, sm: 6, lg: 4 }`), e sem `base` o campo ocupa a linha abaixo
do primeiro breakpoint dado; `{ mobile: 6 }` vale abaixo do breakpoint de
celular, e acima o campo volta à linha inteira. Dentro de um escopo de
contêiner (`Drawer`, painel do `SplitLayout`; `Card` e `Dialog` por opt-in), os breakpoints são
os do contêiner.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type ColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
```

## Citado pelos tipos

[ContentEntry](https://geminexus.github.io/Reactify/api/tipos/ContentEntry.md), [FieldBase](https://geminexus.github.io/Reactify/api/tipos/FieldBase.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ColSpan-components-form-field-types.json](https://geminexus.github.io/Reactify/api/types/ColSpan-components-form-field-types.json).
