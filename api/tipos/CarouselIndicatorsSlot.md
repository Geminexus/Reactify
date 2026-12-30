# CarouselIndicatorsSlot

As variáveis do slot `indicators` (o grupo inteiro, pontos ou contador).

```tsx
import type { CarouselIndicatorsSlot } from "@geminexus/reactify";
```

## Definição

```ts
interface CarouselIndicatorsSlot {
  /** A página à vista, a partir de 0. */
  page: number;
  pageCount: number;
  /** Vai à página dada. */
  goToPage: (page: number) => void;
  /** A posição do grupo na linha de baixo. */
  className: string;
}
```

## Usado em

- [Carousel](https://geminexus.github.io/Reactify/api/Carousel.md): `slots`, `slots.indicators`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CarouselIndicatorsSlot.json](https://geminexus.github.io/Reactify/api/types/CarouselIndicatorsSlot.json).
