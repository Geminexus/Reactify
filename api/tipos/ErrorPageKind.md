# ErrorPageKind

O que a tela diz: um tipo de falha (`ErrorKind`, o mesmo do `QueryState` e
do `errorKind` de `helpers`) ou `maintenance` (o app fora do ar de propósito).

```tsx
import type { ErrorPageKind } from "@geminexus/reactify";
```

## Definição

```ts
type ErrorPageKind = ErrorKind | "maintenance";
```

Tipos do kit citados: [ErrorKind](https://geminexus.github.io/Reactify/api/tipos/ErrorKind.md).

## Usado em

- [ErrorPage](https://geminexus.github.io/Reactify/api/ErrorPage.md): `status`

## Citado pelos tipos

[ErrorPageVars](https://geminexus.github.io/Reactify/api/tipos/ErrorPageVars.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ErrorPageKind.json](https://geminexus.github.io/Reactify/api/types/ErrorPageKind.json).
