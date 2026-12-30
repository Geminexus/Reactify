# ButtonFeedback

O retorno tátil e visual do `Button` (`feedback`). Cru de propósito: o kit
dispara e marca; a animação é do app, pelo `data-feedback`, pela parte
`feedbackContent` ou pelo `slots.feedbackEffect`, salvo o `animation: "pop"`.

```tsx
import type { ButtonFeedback } from "@geminexus/reactify";
```

## Definição

```ts
interface ButtonFeedback {
  /**
   * Quando dispara. `"press"`: a cada clique (ou Enter e Espaço).
   * `"activate"`: só no clique que marca a alternância (`aria-pressed` de
   * `false` a `true`), o caso do favoritar; desmarcar não dispara. Mudar
   * `pressed` por fora (dados que chegaram) e montar já marcado nunca
   * disparam: só o gesto da pessoa. Padrão: `"activate"` no botão de
   * alternância (`pressed`, `defaultPressed` ou `onPressedChange`) e
   * `"press"` fora dele.
   */
  on?: "press" | "activate";
  /**
   * A vibração de cada disparo (`haptic`): um nome (`"tap"`, `"double"`,
   * `"triple"`, `"long"` ou um do `KitDefaults.Haptics`) ou a série crua
   * (`20`, `[30, 40, 30]`). Ausente ou `false`: não vibra.
   */
  haptic?: HapticPattern | false;
  /**
   * A animação do kit no conteúdo a cada disparo. `"pop"`: o conteúdo cresce
   * a 1,25 e volta, como uma mola (`motion-activate-pop`, na duração lenta);
   * com movimento reduzido, não anima. Ausente ou `false`: nenhuma (anime
   * pelo `data-feedback`).
   */
  animation?: "pop" | false;
}
```

Tipos do kit citados: [HapticPattern](https://geminexus.github.io/Reactify/api/tipos/HapticPattern.md).

## Usado em

- [Button](https://geminexus.github.io/Reactify/api/Button.md): `feedback`
- [CopyButton](https://geminexus.github.io/Reactify/api/CopyButton.md): `feedback`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `feedback`
- [ThemeToggle](https://geminexus.github.io/Reactify/api/ThemeToggle.md): `feedback`

## Citado pelos tipos

[ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ButtonFeedback.json](https://geminexus.github.io/Reactify/api/types/ButtonFeedback.json).
