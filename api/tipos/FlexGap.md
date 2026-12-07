# FlexGap

Espaço entre os itens: um token vale para os dois eixos; `{ x, y }` dá um por
eixo e o lado omitido herda o do breakpoint anterior.

```tsx
import type { FlexGap } from "@geminexus/reactify";
```

## Definição

```ts
type FlexGap = SpaceToken | { x?: SpaceToken; y?: SpaceToken };
```

Tipos do kit citados: [SpaceToken](https://geminexus.github.io/Reactify/api/tipos/SpaceToken.md).

## Usado em

- [Row](https://geminexus.github.io/Reactify/api/Row.md): `gap`
- [Stack](https://geminexus.github.io/Reactify/api/Stack.md): `gap`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FlexGap.json](https://geminexus.github.io/Reactify/api/types/FlexGap.json).
