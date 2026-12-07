# StepperControls

O que o painel em função recebe para conduzir o assistente.

```tsx
import type { StepperControls } from "@geminexus/reactify";
```

## Definição

```ts
interface StepperControls {
  /** Valida com `canAdvance` e vai à próxima etapa habilitada; na última, não faz nada. */
  next: () => void;
  /** Volta à etapa habilitada anterior, sem validar. */
  back: () => void;
  /** Vai direto à etapa pelo `id`, sem validar; etapa inexistente ou desabilitada avisa e não troca. */
  goTo: (id: string) => void;
  /** Valida com `canAdvance` e chama `onFinish`. */
  finish: () => void;
  /** Não há etapa habilitada antes da atual. */
  isFirst: boolean;
  /** Não há etapa habilitada depois da atual. */
  isLast: boolean;
}
```

## Citado pelos tipos

[StepConfig](https://geminexus.github.io/Reactify/api/tipos/StepConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/StepperControls.json](https://geminexus.github.io/Reactify/api/types/StepperControls.json).
