# TourTarget

O alvo de um passo: seletor CSS, `ref` ou função que devolve o elemento.

```tsx
import type { TourTarget } from "@geminexus/reactify";
```

## Definição

```ts
type TourTarget = string | RefObject<Element | null> | (() => Element | null | undefined);
```

## Citado pelos tipos

[TourStep](https://geminexus.github.io/Reactify/api/tipos/TourStep.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TourTarget.json](https://geminexus.github.io/Reactify/api/types/TourTarget.json).
