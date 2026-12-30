# ButtonSlotVars

As partes que o Button deixa trocar por `slots`, com o que cada uma recebe.

```tsx
import type { ButtonSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface ButtonSlotVars {
  /**
   * A camada de efeito de cada disparo do `feedback` (partículas, um brilho):
   * desenhada sobre o botão (`absolute inset-0`, `pointer-events: none`,
   * `aria-hidden`), fora do layout e do nome acessível, sem recorte (pode
   * sair da caixa). Monta de novo a cada disparo, então a animação começa do
   * zero; fica até o próximo disparo ou até o `done()`. Nunca na montagem.
   */
  feedbackEffect: ButtonFeedbackEffectVars;
}
```

Tipos do kit citados: [ButtonFeedbackEffectVars](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedbackEffectVars.md).

## Usado em

- [Button](https://geminexus.github.io/Reactify/api/Button.md): `slots`
- [CopyButton](https://geminexus.github.io/Reactify/api/CopyButton.md): `slots`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `slots`
- [ThemeToggle](https://geminexus.github.io/Reactify/api/ThemeToggle.md): `slots`

## Citado pelos tipos

[ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ButtonSlotVars.json](https://geminexus.github.io/Reactify/api/types/ButtonSlotVars.json).
