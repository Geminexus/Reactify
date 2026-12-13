# CommandPaletteSlotMap

As partes da paleta que aceitam conteúdo (`slots`), com o que cada uma recebe.

```tsx
import type { CommandPaletteSlotMap } from "@geminexus/reactify";
```

## Definição

```ts
interface CommandPaletteSlotMap {
  /** O "nenhuma ação encontrada": o nó (dica, ação) ou a função com `renderDefault`. */
  empty: undefined;
  /** Rodapé sob a lista (atalhos, dica); sem padrão. */
  footer: undefined;
  /**
   * O conteúdo de cada comando (o `ListItem` do kit, com ícone, rótulo,
   * segunda linha e atalho), dentro da opção do kit.
   */
  item: CommandPaletteItemSlot;
}
```

Tipos do kit citados: [CommandPaletteItemSlot](https://geminexus.github.io/Reactify/api/tipos/CommandPaletteItemSlot.md).

## Usado em

- [CommandPalette](https://geminexus.github.io/Reactify/api/CommandPalette.md): `slots`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CommandPaletteSlotMap.json](https://geminexus.github.io/Reactify/api/types/CommandPaletteSlotMap.json).
