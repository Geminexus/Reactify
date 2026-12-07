# DialogControls

O que o conteúdo em função recebe para agir no diálogo.

```tsx
import type { DialogControls } from "@geminexus/reactify";
```

## Definição

```ts
interface DialogControls {
  /**
   * Fecha o diálogo. É um fechar explícito, como o Cancelar: não passa pelo
   * `confirmOnClose`.
   */
  close: () => void;
}
```

## Usado em

- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `onSubmit`

## Citado pelos tipos

[DialogContent](https://geminexus.github.io/Reactify/api/tipos/DialogContent.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DialogControls.json](https://geminexus.github.io/Reactify/api/types/DialogControls.json).
