# ScrollIndexSection

Onde uma seção do `ScrollIndex` começa: a posição do primeiro item dela.

```tsx
import type { ScrollIndexSection } from "@geminexus/reactify";
```

## Definição

```ts
interface ScrollIndexSection {
  /** O rótulo na faixa e no chip ("A", "2024", "Pendentes"). */
  label: string;
  /** A posição do primeiro item da seção (o `data-index-pos` dele). */
  offset: number;
}
```

## Usado em

- [ScrollIndex](https://geminexus.github.io/Reactify/api/ScrollIndex.md): `sections`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ScrollIndexSection.json](https://geminexus.github.io/Reactify/api/types/ScrollIndexSection.json).
