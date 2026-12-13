# FormDialogSlotProps

As subpeças do kit que o `FormDialog` desenha, para o `slotProps`: as do
formulário de dentro (`FormBuilderSlotProps`) e as da caixa. Somam às do kit
e aos padrões (chaves `FormDialog` e `FormBuilder`); a instância vence.

```tsx
import type { FormDialogSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface FormDialogSlotProps extends FormBuilderSlotProps {
  /**
   * O `Dialog` da caixa: `size`, `mobile`, `fullscreen`, `closable`,
   * `persistent`, `breakpointsOf`, `className` e `classNames`. Vale por cima
   * das props de mesmo nome do `FormDialog`.
   */
  dialog: Pick<
    DialogProps,
    | "size"
    | "mobile"
    | "fullscreen"
    | "closable"
    | "persistent"
    | "breakpointsOf"
    | "className"
    | "classNames"
  >;
  /** O botão Cancelar do rodapé: `variant`, `color` e `className`. */
  cancelButton: FormButtonSlotProps;
  /** O `Stepper` das etapas (`steps`): `layout`, `label`, `className`, `classNames` e `slots`. */
  stepper: Pick<StepperProps, "layout" | "label" | "className" | "classNames" | "slots">;
}
```

Tipos do kit citados: [DialogProps](https://geminexus.github.io/Reactify/api/tipos/DialogProps.md), [FormBuilderSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormBuilderSlotProps.md), [FormButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormButtonSlotProps.md), [StepperProps](https://geminexus.github.io/Reactify/api/tipos/StepperProps.md).

## Usado em

- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `slotProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FormDialogSlotProps.json](https://geminexus.github.io/Reactify/api/types/FormDialogSlotProps.json).
