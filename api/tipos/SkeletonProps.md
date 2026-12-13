# SkeletonProps

Sem `preset`, é o bloco simples: só a forma, decorativo, e quem o usa
anuncia o carregamento. Com `preset`, é o lugar inteiro de uma região que
carrega: anuncia "Carregando" (`role="status"`; um `aria-label` próprio,
como "Carregando clientes", troca o nome) e esconde as formas do leitor de
tela.

```tsx
import type { SkeletonProps } from "@geminexus/reactify";
```

## Definição

```ts
type SkeletonProps =
  | (ComponentProps<"div"> &
      KitCommonProps & {
        preset?: undefined;
        /**
         * Classes por parte: `block` é cada forma que pulsa (as do preset e o
         * próprio bloco simples). `className` é a região (no bloco simples, o
         * próprio bloco).
         */
        classNames?: ClassNames<SkeletonPart>;
      })
  | (PresetBase & {
      /** Parágrafo: `lines` linhas, a última mais curta. */
      preset: "text";
      /** Quantidade de linhas do parágrafo. Padrão: 3. */
      lines?: number;
    })
  | (PresetBase & {
      /**
       * Tabela: cabeçalho e `rows` linhas. `columns` é a quantidade ou a
       * descrição das colunas reais (cabeçalho e largura). Abaixo do
       * `cardBelow` (padrão `md`, 48rem do contêiner) vira cartões, como a
       * `DataTable`. É contêiner de consulta: a largura vem do pai (num pai
       * que encolhe ao conteúdo, dê largura a ele).
       */
      preset: "table";
      /**
       * O mesmo `cardBelow` da `DataTable` que o esqueleto imita: abaixo dessa
       * largura do contêiner, cartões; `false`, sempre tabela. Padrão `"md"`;
       * aceita padrão pelo `KitDefaults` (chave `Skeleton`).
       */
      cardBelow?: KitBreakpoint | false;
      /** Linhas abaixo do cabeçalho. Padrão: 5. */
      rows?: number;
      /**
       * Quantidade de colunas ou a descrição das colunas reais (cabeçalho e
       * largura), para o esqueleto ter a forma da tabela. Padrão: 4.
       */
      columns?: number | readonly SkeletonColumn[];
      /**
       * Respiro das linhas, o mesmo da `DataTable`: a linha do esqueleto tem a
       * altura da linha real; os cartões do contêiner estreito usam o mesmo
       * degrau na escala de bloco. Aceita valor por breakpoint, resolvido por CSS.
       */
      density?: Responsive<KitDensity>;
    })
  | (PresetBase & {
      /** Lista: `rows` itens de título e descrição, com ou sem avatar à esquerda. */
      preset: "list";
      /** Quantidade de itens. Padrão: 4. */
      rows?: number;
      /** Círculo de avatar à esquerda de cada item. Padrão: `false`. */
      avatar?: boolean;
      /**
       * Respiro de cada item, o do `ListItem` real. Padrão: o da subárvore.
       * Aceita valor por breakpoint, resolvido por CSS.
       */
      density?: Responsive<KitDensity>;
    })
  | (PresetBase & {
      /** Cartão: título (com avatar, se pedido) e `lines` linhas de texto. */
      preset: "card";
      /** Linhas de texto sob o título. Padrão: 3. */
      lines?: number;
      /** Círculo de avatar ao lado do título. Padrão: `false`. */
      avatar?: boolean;
      /**
       * Respiro interno do cartão, o do `Card` real. Padrão: o da subárvore.
       * Aceita valor por breakpoint, resolvido por CSS.
       */
      density?: Responsive<KitDensity>;
    })
  | (PresetBase & {
      /** Avatar: o círculo de 40px. */
      preset: "avatar";
    });
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitBreakpoint](https://geminexus.github.io/Reactify/api/tipos/KitBreakpoint.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [PresetBase](https://geminexus.github.io/Reactify/api/tipos/PresetBase.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SkeletonColumn](https://geminexus.github.io/Reactify/api/tipos/SkeletonColumn.md), [SkeletonPart](https://geminexus.github.io/Reactify/api/tipos/SkeletonPart.md).

## Citado pelos tipos

[SkeletonPreset](https://geminexus.github.io/Reactify/api/tipos/SkeletonPreset.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SkeletonProps.json](https://geminexus.github.io/Reactify/api/types/SkeletonProps.json).
