# ErrorKind

O tipo da falha, que decide título, dica, ícone e "Tentar de novo" do erro
mostrado ao usuário (`QueryState`).

```tsx
import type { ErrorKind } from "@geminexus/reactify";
```

## Definição

```ts
type ErrorKind =
  /** Sem status e sem conexão (`navigator.onLine === false`). */
  | "offline"
  /** Sem status, falha de rede (`TypeError` do fetch, `code: "ERR_NETWORK"`, status 0). */
  | "network"
  /** Falha do servidor (5xx). */
  | "server"
  /** Sessão ausente ou expirada (401). */
  | "unauthorized"
  /** Sem permissão (403). */
  | "forbidden"
  /** Item ou endereço inexistente (404). */
  | "notFound"
  /** O resto: outros 4xx e erro sem forma conhecida. */
  | "unknown";
```

## Usado em

- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `slots.error`

## Citado pelos tipos

[ErrorInfo](https://geminexus.github.io/Reactify/api/tipos/ErrorInfo.md), [ErrorPageKind](https://geminexus.github.io/Reactify/api/tipos/ErrorPageKind.md), [QueryStateSlots](https://geminexus.github.io/Reactify/api/tipos/QueryStateSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ErrorKind.json](https://geminexus.github.io/Reactify/api/types/ErrorKind.json).
