# StepItemSlotVars

Variáveis do slot `step`: as da etapa e o clique dela.

```tsx
import type { StepItemSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface StepItemSlotVars extends StepSlotVars {
  /** Pede a troca para esta etapa (o clique do kit); `undefined` quando a etapa não é clicável. */
  onSelect?: () => void;
}
```

Tipos do kit citados: [StepSlotVars](https://geminexus.github.io/Reactify/api/tipos/StepSlotVars.md).

## Usado em

- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `slots.step`

## Citado pelos tipos

[StepperSlots](https://geminexus.github.io/Reactify/api/tipos/StepperSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/StepItemSlotVars.json](https://geminexus.github.io/Reactify/api/types/StepItemSlotVars.json).
