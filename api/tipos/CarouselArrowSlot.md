# CarouselArrowSlot

As variáveis do slot `arrow` (cada seta).

```tsx
import type { CarouselArrowSlot } from "@geminexus/reactify";
```

## Definição

```ts
interface CarouselArrowSlot {
  side: "start" | "end";
  /** Na ponta, sem `loop`: nada a mostrar desse lado (`aria-disabled` na seta do kit). */
  atEdge: boolean;
  /** O nome acessível da seta ("Slide anterior", "Próximo slide"). */
  label: string;
  /** O id da viewport, para o `aria-controls`. */
  controls: string;
  /** A posição da seta no modo em vigor (`arrows`). */
  className: string;
  /** Anda um passo (`step`) para este lado; sem efeito na ponta. */
  go: () => void;
}
```

## Usado em

- [Carousel](https://geminexus.github.io/Reactify/api/Carousel.md): `slots`, `slots.arrow`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CarouselArrowSlot.json](https://geminexus.github.io/Reactify/api/types/CarouselArrowSlot.json).
