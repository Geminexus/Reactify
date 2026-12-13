# CommandPaletteItemSlot

O que o `slots.item` recebe: o comando e se ele está desabilitado (ou em andamento).

```tsx
import type { CommandPaletteItemSlot } from "@geminexus/reactify";
```

## Definição

```ts
interface CommandPaletteItemSlot {
  item: CommandItemConfig;
  disabled: boolean;
}
```

Tipos do kit citados: [CommandItemConfig](https://geminexus.github.io/Reactify/api/tipos/CommandItemConfig.md).

## Usado em

- [CommandPalette](https://geminexus.github.io/Reactify/api/CommandPalette.md): `slots.item`

## Citado pelos tipos

[CommandPaletteSlotMap](https://geminexus.github.io/Reactify/api/tipos/CommandPaletteSlotMap.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CommandPaletteItemSlot.json](https://geminexus.github.io/Reactify/api/types/CommandPaletteItemSlot.json).
