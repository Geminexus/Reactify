# SkeletonPreset

Esqueleto em objeto: os props de um preset do `Skeleton` (`{ preset: "list",
rows: 4 }`). Sem `classNames`, `loading` e `children`: quem decide o
carregando é a `query`. O `className` soma ao do `QueryState`.

```tsx
import type { SkeletonPreset } from "@geminexus/reactify";
```

## Definição

```ts
type SkeletonPreset = DistributiveOmit<
  Extract<SkeletonProps, { preset: string }>,
  "classNames" | "loading" | "children"
>;
```

Tipos do kit citados: [DistributiveOmit](https://geminexus.github.io/Reactify/api/tipos/DistributiveOmit.md), [SkeletonProps](https://geminexus.github.io/Reactify/api/tipos/SkeletonProps.md).

## Usado em

- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `skeleton`

## Citado pelos tipos

[QueryStateProps](https://geminexus.github.io/Reactify/api/tipos/QueryStateProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SkeletonPreset.json](https://geminexus.github.io/Reactify/api/types/SkeletonPreset.json).
