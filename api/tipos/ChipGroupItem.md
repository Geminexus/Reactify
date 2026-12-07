# ChipGroupItem

Um chip do `ChipGroup`: o valor, o rótulo, o ícone e o bloqueio.

```tsx
import type { ChipGroupItem } from "@geminexus/reactify";
```

## Definição

```ts
interface ChipGroupItem {
  /** Valor que entra na lista do grupo quando o chip está marcado. Único no grupo. */
  value: string;
  /** Rótulo do chip; é o nome acessível. */
  label: string;
  /** Ícone antes do rótulo (decorativo). */
  icon?: ReactNode;
  /**
   * Bloqueia o chip. `true` o tira das setas. Texto não vazio é o motivo: o
   * chip segue nas setas e não tem `aria-disabled` (o grupo o pularia); o
   * motivo abre num tooltip (mouse, foco e toque) e a descrição acessível
   * anuncia "Indisponível: <motivo>" (`unavailableReason` das mensagens).
   */
  disabled?: boolean | string;
}
```

## Usado em

- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `items`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipGroupItem.json](https://geminexus.github.io/Reactify/api/types/ChipGroupItem.json).
