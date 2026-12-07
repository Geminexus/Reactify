# KitColor

Um tom do kit ou uma cor CSS livre (`#3366ff`, `oklch(...)`, `var(--x)`,
`currentColor`).

Com cor livre, o kit deriva fundo, hover e contorno por `color-mix` a partir
dela. No `flat`, o texto vira preto ou branco conforme a luminância relativa
da cor (`color(from ... xyz-d65 ...)`: preto acima de Y 0,179, branco abaixo,
a mesma regra do `--primary-foreground`); nos outros estilos o texto usa a própria cor, e o
contraste AA dela sobre o fundo da página é de quem a passa: o kit não tem
como verificá-lo. Valor inválido não quebra a renderização: ele só vira o
valor de uma variável CSS, que o navegador ignora.

```tsx
import type { KitColor } from "@geminexus/reactify";
```

## Definição

```ts
type KitColor = KitTone | KitCssColor;
```

Tipos do kit citados: [KitCssColor](https://geminexus.github.io/Reactify/api/tipos/KitCssColor.md), [KitTone](https://geminexus.github.io/Reactify/api/tipos/KitTone.md).

## Usado em

- [ActionMenu](https://geminexus.github.io/Reactify/api/ActionMenu.md): `color`
- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `color`
- [Button](https://geminexus.github.io/Reactify/api/Button.md): `color`
- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `color`
- [Chip](https://geminexus.github.io/Reactify/api/Chip.md): `color`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `color`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `color`
- [AlertDialogCancel (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `color`
- [Progress](https://geminexus.github.io/Reactify/api/Progress.md): `color`

## Citado pelos tipos

[AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [ChipAppearance](https://geminexus.github.io/Reactify/api/tipos/ChipAppearance.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitColor.json](https://geminexus.github.io/Reactify/api/types/KitColor.json).
