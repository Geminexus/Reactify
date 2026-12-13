# ConfirmationSlotProps

As subpeças do kit que a `Confirmation` desenha, para o `slotProps`. Somam
ao que a peça passa e aos padrões (chave `Confirmation`); a instância vence.

```tsx
import type { ConfirmationSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ConfirmationSlotProps {
  /**
   * O `Dialog` da caixa: `size` (padrão `"sm"`), `mobile` (padrão
   * `"dialog"`), `className` e `classNames`. O `className` soma ao da
   * `Confirmation`, e o `classNames` às partes `title` e `description` dela.
   */
  dialog: Pick<DialogProps, "size" | "mobile" | "className" | "classNames">;
  /**
   * O botão de confirmar: `variant` (padrão `"flat"`), `color` (padrão
   * `"primary"`, ou `"destructive"` com `destructive`) e `className`, que soma
   * ao `classNames.confirm`.
   */
  confirmButton: Pick<ButtonProps, "variant" | "color" | "className">;
  /**
   * O botão Cancelar: `variant` (padrão `"outlined"`), `color` (padrão
   * `"neutral"`) e `className`, que soma ao `classNames.cancel`.
   */
  cancelButton: Pick<ButtonProps, "variant" | "color" | "className">;
  /**
   * O `Alert` do erro (`error`): `variant`, `density` (padrão: o da subárvore),
   * `className` (soma ao `classNames.error`) e `classNames`. O tom é sempre
   * o de erro.
   */
  alert: Pick<AlertProps, "variant" | "density" | "className" | "classNames">;
}
```

Tipos do kit citados: [AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [ButtonProps](https://geminexus.github.io/Reactify/api/tipos/ButtonProps.md), [DialogProps](https://geminexus.github.io/Reactify/api/tipos/DialogProps.md).

## Usado em

- [Confirmation](https://geminexus.github.io/Reactify/api/Confirmation.md): `slotProps`

## Citado pelos tipos

[ConfirmationOwnProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationOwnProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ConfirmationSlotProps.json](https://geminexus.github.io/Reactify/api/types/ConfirmationSlotProps.json).
