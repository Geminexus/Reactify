# ActionDialog

O diálogo que a ação abre (`ActionConfig.dialog`): as props do `Dialog` do
kit, sem as de abrir (`open`, `defaultOpen`, `trigger`), que são da ação.

```tsx
import type { ActionDialog } from "@geminexus/reactify";
```

## Definição

```ts
type ActionDialog = Omit<DialogProps, "open" | "defaultOpen" | "trigger">;
```

Tipos do kit citados: [DialogProps](https://geminexus.github.io/Reactify/api/tipos/DialogProps.md).

## Citado pelos tipos

[ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionDialog.json](https://geminexus.github.io/Reactify/api/types/ActionDialog.json).
