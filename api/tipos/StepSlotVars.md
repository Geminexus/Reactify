# StepSlotVars

Variáveis dos slots do Stepper: a posição, o estado e a etapa.

```tsx
import type { StepSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface StepSlotVars {
  index: number;
  status: StepStatus;
  step: StepConfig;
}
```

Tipos do kit citados: [StepConfig](https://geminexus.github.io/Reactify/api/tipos/StepConfig.md), [StepStatus](https://geminexus.github.io/Reactify/api/tipos/StepStatus.md).

## Usado em

- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `slots.indicator`, `slots.content`

## Citado pelos tipos

[StepItemSlotVars](https://geminexus.github.io/Reactify/api/tipos/StepItemSlotVars.md), [StepperSlots](https://geminexus.github.io/Reactify/api/tipos/StepperSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/StepSlotVars.json](https://geminexus.github.io/Reactify/api/types/StepSlotVars.json).
