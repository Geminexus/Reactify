# AvatarGroupMoreVars

As variáveis que o slot `more` recebe: quantos não aparecem (`count`), o
nome por extenso (`label`, da mensagem `avatarMore`) e os avatares ocultos
(`hidden`), para listá-los num popover.

```tsx
import type { AvatarGroupMoreVars } from "@geminexus/reactify";
```

## Definição

```ts
interface AvatarGroupMoreVars {
  count: number;
  label: string;
  hidden: ReactNode[];
}
```

## Usado em

- [AvatarGroup](https://geminexus.github.io/Reactify/api/AvatarGroup.md): `slots.more`

## Citado pelos tipos

[AvatarGroupSlots](https://geminexus.github.io/Reactify/api/tipos/AvatarGroupSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AvatarGroupMoreVars.json](https://geminexus.github.io/Reactify/api/types/AvatarGroupMoreVars.json).
