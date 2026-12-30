# CarouselClassState

O estado que as classes recebem (os nomes seguem os `data-*`).

```tsx
import type { CarouselClassState } from "@geminexus/reactify";
```

## Definição

```ts
interface CarouselClassState {
  /** A troca automática está ligada e não foi pausada pela pessoa. */
  playing: boolean;
  /** Arraste com o mouse em andamento. */
  dragging: boolean;
  /** Na parte `slide`: o slide está na página à vista. Na `indicator`: é o da página à vista. */
  active: boolean;
  /** Só na parte `arrow`. */
  side: "start" | "end" | undefined;
}
```

## Usado em

- [Carousel](https://geminexus.github.io/Reactify/api/Carousel.md): `classNames`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CarouselClassState.json](https://geminexus.github.io/Reactify/api/types/CarouselClassState.json).
