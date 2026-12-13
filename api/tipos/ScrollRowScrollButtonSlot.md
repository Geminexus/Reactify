# ScrollRowScrollButtonSlot

As variáveis do slot `scrollButton` (cada seta).

```tsx
import type { ScrollRowScrollButtonSlot } from "@geminexus/reactify";
```

## Definição

```ts
interface ScrollRowScrollButtonSlot {
  side: "start" | "end";
  /** Na ponta: nada a rolar desse lado (`aria-disabled` na seta do kit). */
  atEdge: boolean;
  /** O nome acessível da seta ("Itens anteriores", "Próximos itens"). */
  label: string;
  /** O id da viewport, para o `aria-controls`. */
  controls: string;
  /** Posição sobre a ponta e visibilidade por `arrows`. */
  className: string;
  /** Rola um passo (`step`) para este lado; sem efeito na ponta. */
  scroll: () => void;
}
```

## Usado em

- [ScrollRow](https://geminexus.github.io/Reactify/api/ScrollRow.md): `slots`, `slots.scrollButton`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ScrollRowScrollButtonSlot.json](https://geminexus.github.io/Reactify/api/types/ScrollRowScrollButtonSlot.json).
