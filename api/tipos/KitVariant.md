# KitVariant

Estilo da superfície.
- `flat`: fundo sólido do tom, texto na cor própria para ele.
- `tonal`: fundo suave tingido, texto no tom.
- `outlined`: sem fundo; contorno e texto no tom.
- `text`: sem fundo nem contorno; texto no tom e tinta suave no hover.
- `plain`: só o texto no tom, sem tinta no hover (mínimo, como um link).
- `solo`: fundo da superfície neutra (`muted`), sem borda; o tom tinge só
  o texto e o ícone (o fundo tingido é o `tonal`).

```tsx
import type { KitVariant } from "@geminexus/reactify";
```

## Definição

```ts
type KitVariant = "flat" | "tonal" | "outlined" | "text" | "plain" | "solo";
```

## Usado em

- [ActionMenu](https://geminexus.github.io/Reactify/api/ActionMenu.md): `variant`
- [Button](https://geminexus.github.io/Reactify/api/Button.md): `variant`
- [CopyButton](https://geminexus.github.io/Reactify/api/CopyButton.md): `variant`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `variant`
- [AlertDialogCancel (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `variant`
- [ThemeToggle](https://geminexus.github.io/Reactify/api/ThemeToggle.md): `variant`

## Citado pelos tipos

[ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitVariant.json](https://geminexus.github.io/Reactify/api/types/KitVariant.json).
