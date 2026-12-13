# StepperSlotProps

As subpeças do kit que o Stepper desenha, para o `slotProps`.

```tsx
import type { StepperSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface StepperSlotProps {
  /** A dica do motivo da etapa `disabled` com texto: `side`, `align`, `className`, `classNames`. */
  tooltip: ReasonTooltipProps;
  /** O botão Voltar do assistente: `variant`, `color`, `rounded`, `className`, `classNames`. */
  back: StepperButtonSlotProps;
  /** O botão Continuar do assistente (também o Concluir, na última etapa): as mesmas props do `back`. */
  next: StepperButtonSlotProps;
  /** Só o Concluir (o botão da última etapa): soma ao `next` e vence nele. */
  finish: StepperButtonSlotProps;
}
```

Tipos do kit citados: [ReasonTooltipProps](https://geminexus.github.io/Reactify/api/tipos/ReasonTooltipProps.md), [StepperButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/StepperButtonSlotProps.md).

## Usado em

- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `slotProps`

## Citado pelos tipos

[StepperProps](https://geminexus.github.io/Reactify/api/tipos/StepperProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/StepperSlotProps.json](https://geminexus.github.io/Reactify/api/types/StepperSlotProps.json).
