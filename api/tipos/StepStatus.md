# StepStatus

Estado da etapa. Vem da posição (`done`, `current`, `upcoming`), ou de
`StepConfig.done` quando a etapa o tem, e, por cima, de `error` (vence) e
`disabled`: uma etapa `disabled` já passada perde o "concluída" e vira
`disabled`.

```tsx
import type { StepStatus } from "@geminexus/reactify";
```

## Definição

```ts
type StepStatus = "done" | "current" | "upcoming" | "error" | "disabled";
```

## Citado pelos tipos

[StepSlotVars](https://geminexus.github.io/Reactify/api/tipos/StepSlotVars.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/StepStatus.json](https://geminexus.github.io/Reactify/api/types/StepStatus.json).
