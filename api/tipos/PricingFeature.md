# PricingFeature

Um item da lista do plano.

```tsx
import type { PricingFeature } from "@geminexus/reactify";
```

## Definição

```ts
interface PricingFeature {
  /** O que o plano inclui ("5 usuários", "Relatórios por e-mail"). */
  label: ReactNode;
  /** `false` mostra o item riscado, com um traço: o plano não o tem. Padrão: `true`. */
  included?: boolean | undefined;
}
```

## Usado em

- [PricingCard](https://geminexus.github.io/Reactify/api/PricingCard.md): `features`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PricingFeature.json](https://geminexus.github.io/Reactify/api/types/PricingFeature.json).
