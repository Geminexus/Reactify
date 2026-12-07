# ClassNameValue

A classe de uma parte: uma string ou uma função do estado da peça, que
devolve a classe daquele estado (`undefined` não soma nada).

```tsx
import type { ClassNameValue } from "@geminexus/reactify";
```

## Definição

```ts
type ClassNameValue<S> = string | ((state: S) => string | undefined);
```

## Citado pelos tipos

[ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ClassNameValue.json](https://geminexus.github.io/Reactify/api/types/ClassNameValue.json).
