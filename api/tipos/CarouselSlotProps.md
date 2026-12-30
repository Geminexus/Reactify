# CarouselSlotProps

As subpeças do kit que o carrossel desenha, para o `slotProps`.

```tsx
import type { CarouselSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface CarouselSlotProps {
  /** As duas setas (`variant`, `color`, `rounded`, `className`…). */
  arrow: CarouselButtonProps;
  /** O botão de pausar e retomar a troca automática. */
  playButton: CarouselButtonProps;
}
```

Tipos do kit citados: [CarouselButtonProps](https://geminexus.github.io/Reactify/api/tipos/CarouselButtonProps.md).

## Usado em

- [Carousel](https://geminexus.github.io/Reactify/api/Carousel.md): `slotProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CarouselSlotProps.json](https://geminexus.github.io/Reactify/api/types/CarouselSlotProps.json).
