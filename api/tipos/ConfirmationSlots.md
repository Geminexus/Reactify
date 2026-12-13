# ConfirmationSlots

Conteúdo por parte da confirmação. Em `title`, `cancel` e `confirm`, que dão
o nome acessível, "sem conteúdo" não vale: slot que desenha vazio (`null`,
`false`, `""`) cai no texto padrão. Em `description` e `confirmIcon`, `null`
tira a parte.

```tsx
import type { ConfirmationSlots } from "@geminexus/reactify";
```

## Definição

```ts
type ConfirmationSlots = Slots<Record<ConfirmationPart, ConfirmationVars>>;
```

Tipos do kit citados: [ConfirmationPart](https://geminexus.github.io/Reactify/api/tipos/ConfirmationPart.md), [ConfirmationVars](https://geminexus.github.io/Reactify/api/tipos/ConfirmationVars.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Usado em

- [Confirmation](https://geminexus.github.io/Reactify/api/Confirmation.md): `slots`

## Citado pelos tipos

[ConfirmationOwnProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationOwnProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ConfirmationSlots.json](https://geminexus.github.io/Reactify/api/types/ConfirmationSlots.json).
