# ConfirmationProps

As props da `Confirmation`: as próprias e as nativas de `div`, que vão ao
popup da caixa (a raiz), com a `ref`.

```tsx
import type { ConfirmationProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ConfirmationProps
  extends
    Omit<
      ComponentPropsWithRef<"div">,
      keyof ConfirmationOwnProps | "children" | "role" | "onSubmit"
    >,
    ConfirmationOwnProps {}
```

Tipos do kit citados: [ConfirmationOwnProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationOwnProps.md).

## Citado pelos tipos

[ConfirmOptions](https://geminexus.github.io/Reactify/api/tipos/ConfirmOptions.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ConfirmationProps.json](https://geminexus.github.io/Reactify/api/types/ConfirmationProps.json).
