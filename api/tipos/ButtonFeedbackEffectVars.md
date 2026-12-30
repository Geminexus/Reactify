# ButtonFeedbackEffectVars

O que o `slots.feedbackEffect` recebe a cada disparo.

```tsx
import type { ButtonFeedbackEffectVars } from "@geminexus/reactify";
```

## Definição

```ts
interface ButtonFeedbackEffectVars {
  /** O número do disparo, a partir de 1; muda a cada disparo (o efeito remonta). */
  activation: number;
  /** O estado da alternância depois do disparo; `false` fora dela. */
  pressed: boolean;
  /**
   * A pessoa pediu movimento reduzido (`prefers-reduced-motion: reduce`),
   * lido no disparo. O efeito decide: um estado final parado, ou nada.
   */
  reducedMotion: boolean;
  /** Tira o efeito deste disparo (no fim da animação dele). Sem chamar, fica até o próximo. */
  done: () => void;
}
```

## Usado em

- [Button](https://geminexus.github.io/Reactify/api/Button.md): `slots.feedbackEffect`
- [CopyButton](https://geminexus.github.io/Reactify/api/CopyButton.md): `slots.feedbackEffect`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `slots.feedbackEffect`
- [ThemeToggle](https://geminexus.github.io/Reactify/api/ThemeToggle.md): `slots.feedbackEffect`

## Citado pelos tipos

[ButtonSlotVars](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotVars.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ButtonFeedbackEffectVars.json](https://geminexus.github.io/Reactify/api/types/ButtonFeedbackEffectVars.json).
