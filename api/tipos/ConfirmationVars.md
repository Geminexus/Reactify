# ConfirmationVars

O que todo slot da confirmação recebe: o pedido e se ele é destrutivo.

```tsx
import type { ConfirmationVars } from "@geminexus/reactify";
```

## Definição

```ts
interface ConfirmationVars {
  kind: ConfirmationKind;
  destructive: boolean;
}
```

Tipos do kit citados: [ConfirmationKind](https://geminexus.github.io/Reactify/api/tipos/ConfirmationKind.md).

## Usado em

- [Confirmation](https://geminexus.github.io/Reactify/api/Confirmation.md): `slots.title`, `slots.error`, `slots.description`, `slots.confirm`, `slots.cancel`, `slots.confirmIcon`

## Citado pelos tipos

[ConfirmationSlots](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ConfirmationVars.json](https://geminexus.github.io/Reactify/api/types/ConfirmationVars.json).
