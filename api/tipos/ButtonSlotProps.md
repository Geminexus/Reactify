# ButtonSlotProps

As subpeças do kit que o Button desenha, para o `slotProps`.

```tsx
import type { ButtonSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ButtonSlotProps {
  /**
   * A dica do motivo do desabilitado (`disabled` em texto): lado, alinhamento
   * e classes do balão (`side`, `align`, `className`, `classNames`).
   */
  tooltip: ReasonTooltipProps;
}
```

Tipos do kit citados: [ReasonTooltipProps](https://geminexus.github.io/Reactify/api/tipos/ReasonTooltipProps.md).

## Usado em

- [Button](https://geminexus.github.io/Reactify/api/Button.md): `slotProps`
- [CopyButton](https://geminexus.github.io/Reactify/api/CopyButton.md): `slotProps`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `slotProps`
- [ThemeToggle](https://geminexus.github.io/Reactify/api/ThemeToggle.md): `slotProps`

## Citado pelos tipos

[ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ButtonSlotProps.json](https://geminexus.github.io/Reactify/api/types/ButtonSlotProps.json).
