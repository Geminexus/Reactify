# ErrorPageVars

O que os slots da `ErrorPage` recebem: a falha já lida.

```tsx
import type { ErrorPageVars } from "@geminexus/reactify";
```

## Definição

```ts
interface ErrorPageVars {
  /** O tipo em vigor. */
  kind: ErrorPageKind;
  /** O status HTTP: o do `status` numérico, o do `error` ou o do tipo (404, 403, 500…). */
  status?: number;
  /** O detalhe do servidor (`errorDetail`), quando o `error` o tem. */
  detail?: string;
}
```

Tipos do kit citados: [ErrorPageKind](https://geminexus.github.io/Reactify/api/tipos/ErrorPageKind.md).

## Usado em

- [ErrorPage](https://geminexus.github.io/Reactify/api/ErrorPage.md): `slots`, `slots.media`, `slots.code`, `slots.icon`, `slots.actions`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ErrorPageVars.json](https://geminexus.github.io/Reactify/api/types/ErrorPageVars.json).
