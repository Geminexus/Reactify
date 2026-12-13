# ErrorInfo

A falha já lida, para o `error` em função decidir por tipo. A função devolve
um `ErrorStateConfig`: `undefined` num campo fica no padrão do tipo, `null`
tira a parte (`{ title: null }` some com o título, `{ action: null }` com a
ação), e uma `action` de `show: false` devolve o "Tentar de novo".

```tsx
import type { ErrorInfo } from "@geminexus/reactify";
```

## Definição

```ts
interface ErrorInfo {
  /** O tipo da falha (`errorKind`). */
  kind: ErrorKind;
  /** O erro da `query`, como veio. */
  error: unknown;
  /** O status HTTP (`errorStatus`), quando o erro o tem. */
  status?: number;
  /** O detalhe do servidor (`errorDetail`), quando o erro o tem. */
  detail?: string;
}
```

Tipos do kit citados: [ErrorKind](https://geminexus.github.io/Reactify/api/tipos/ErrorKind.md).

## Usado em

- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `error`

## Citado pelos tipos

[QueryStateProps](https://geminexus.github.io/Reactify/api/tipos/QueryStateProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ErrorInfo.json](https://geminexus.github.io/Reactify/api/types/ErrorInfo.json).
