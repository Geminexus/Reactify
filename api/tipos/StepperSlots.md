# StepperSlots

Slots: `indicator` (o conteúdo da bolinha), `content` (o bloco de texto
inteiro da etapa) e `step` (a etapa inteira: bolinha, textos e o botão, no
`li` do kit).

```tsx
import type { StepperSlots } from "@geminexus/reactify";
```

## Definição

```ts
type StepperSlots = Slots<{
  indicator: StepSlotVars;
  content: StepSlotVars;
  step: StepItemSlotVars;
}>;
```

Tipos do kit citados: [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [StepItemSlotVars](https://geminexus.github.io/Reactify/api/tipos/StepItemSlotVars.md), [StepSlotVars](https://geminexus.github.io/Reactify/api/tipos/StepSlotVars.md).

## Usado em

- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `slots`

## Citado pelos tipos

[StepperProps](https://geminexus.github.io/Reactify/api/tipos/StepperProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/StepperSlots.json](https://geminexus.github.io/Reactify/api/types/StepperSlots.json).
