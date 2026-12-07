# SkeletonColumn

Uma coluna do esqueleto de tabela, copiada da coluna real.

```tsx
import type { SkeletonColumn } from "@geminexus/reactify";
```

## Definição

```ts
interface SkeletonColumn {
  /** Cabeçalho; sem ele, o cabeçalho fica vazio (seleção, ações). */
  header?: ReactNode;
  /** Largura do traço no corpo (CSS, por exemplo `"10rem"`); a coluna cresce até ele. */
  width?: string;
  /**
   * Altura do traço quando a célula guarda um controle (o botão de ações, de
   * 36px: `"2.25rem"`). Sem ela, o traço tem a altura de uma linha de texto.
   */
  height?: string;
  /**
   * `end` encosta o traço à direita e o mantém igual em toda linha (número,
   * ações); `start`, o padrão, varia o comprimento por linha, como texto.
   */
  align?: "start" | "end";
  /**
   * A coluna fica do tamanho do traço, sem ganhar a sobra da largura da
   * tabela (seleção, ações), como as colunas de largura fixa da `DataTable`.
   */
  shrink?: boolean;
}
```

## Usado em

- [Skeleton](https://geminexus.github.io/Reactify/api/Skeleton.md): `columns`

## Citado pelos tipos

[SkeletonProps](https://geminexus.github.io/Reactify/api/tipos/SkeletonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SkeletonColumn.json](https://geminexus.github.io/Reactify/api/types/SkeletonColumn.json).
