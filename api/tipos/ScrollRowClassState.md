# ScrollRowClassState

O estado que as classes recebem (os nomes seguem os `data-*`).

```tsx
import type { ScrollRowClassState } from "@geminexus/reactify";
```

## Definição

```ts
interface ScrollRowClassState {
  overflow: boolean;
  scrollStart: boolean;
  scrollEnd: boolean;
  /** Só na parte `item`. */
  selected: boolean;
  /** Só na parte `scrollButton`. */
  side: "start" | "end" | undefined;
}
```

## Usado em

- [ScrollRow](https://geminexus.github.io/Reactify/api/ScrollRow.md): `classNames`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ScrollRowClassState.json](https://geminexus.github.io/Reactify/api/types/ScrollRowClassState.json).
