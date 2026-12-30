# SaveBarSlotVars

O que cada slot da SaveBar recebe.

```tsx
import type { SaveBarSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface SaveBarSlotVars {
  /** Gravando. */
  saving: boolean;
  /** Sem alteração pendente (a confirmação depois de salvar, ou o repouso do `persistent`). */
  saved: boolean;
}
```

## Usado em

- [SaveBar](https://geminexus.github.io/Reactify/api/SaveBar.md): `slots`, `slots.indicator`, `slots.text`, `slots.discard`, `slots.save`

## Citado pelos tipos

[SaveBarProps](https://geminexus.github.io/Reactify/api/tipos/SaveBarProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SaveBarSlotVars.json](https://geminexus.github.io/Reactify/api/types/SaveBarSlotVars.json).
