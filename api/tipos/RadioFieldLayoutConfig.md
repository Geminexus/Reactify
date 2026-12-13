# RadioFieldLayoutConfig

A forma das opções do `radio`, em união: o `indicatorPlacement` só existe
com `layout: "cards"`.

```tsx
import type { RadioFieldLayoutConfig } from "@geminexus/reactify";
```

## Definição

```ts
type RadioFieldLayoutConfig =
  | {
      /** A linha com o botão antes do texto (padrão). */
      layout?: "list";
      indicatorPlacement?: never;
    }
  | {
      /**
       * Cada opção é um cartão clicável inteiro, com o rótulo como título, a
       * `description` como linha de apoio e a borda em destaque quando
       * marcado. Com `inline`, os cartões ficam lado a lado a partir de `md`.
       *
       * @example layout: "cards"
       */
      layout: "cards";
      /**
       * O lado do botão no cartão: `end` (padrão, no fim) ou `start` (no
       * começo). Lógicos: no RTL, `end` fica à esquerda. Sai em
       * `data-indicator-placement` na raiz.
       *
       * @example layout: "cards", indicatorPlacement: "start"
       */
      indicatorPlacement?: RadioIndicatorPlacement;
    };
```

Tipos do kit citados: [RadioIndicatorPlacement](https://geminexus.github.io/Reactify/api/tipos/RadioIndicatorPlacement.md).

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/RadioFieldLayoutConfig.json](https://geminexus.github.io/Reactify/api/types/RadioFieldLayoutConfig.json).
