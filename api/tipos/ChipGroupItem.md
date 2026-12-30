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
  /**
   * Rótulo do chip: texto ou nó (um selo ao lado do nome). Com nó, passe o
   * `textValue`, que vira o nome acessível.
   */
  label: ReactNode;
  /**
   * O texto do `label` quando ele é um nó: o nome acessível do chip. Sem ele,
   * o nome sai do conteúdo do nó e não há aviso em dev: o chip sempre mostra o
   * rótulo (ao contrário do `ButtonToggle` só ícone, onde o nome depende do texto).
   */
  textValue?: string;
  /** Ícone antes do rótulo (decorativo). */
  icon?: ReactNode;
  /**
   * Contagem ao lado do rótulo (quantos itens o filtro tem), em número
   * tabular. Entra no nome acessível ("Pendentes 12").
   */
  count?: number;
  /**
   * Amostra de cor: um ponto na cor exata antes do rótulo (o sólido do tom,
   * ou a cor livre como veio), também no chip marcado. Decorativo: o rótulo
   * diz a cor.
   */
  color?: KitColor;
  /**
   * Bloqueia o chip. `true` o tira das setas. Texto não vazio é o motivo: o
   * chip segue nas setas e não tem `aria-disabled` (o grupo o pularia); o
   * motivo abre num tooltip (mouse, foco e toque) e a descrição acessível
   * anuncia "Indisponível: <motivo>" (`unavailableReason` das mensagens).
   */
  disabled?: boolean | string;
}
```

Tipos do kit citados: [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md).

## Usado em

- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `items`, `itemProps`

## Citado pelos tipos

[ChipGroupChipSlotVars](https://geminexus.github.io/Reactify/api/tipos/ChipGroupChipSlotVars.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipGroupItem.json](https://geminexus.github.io/Reactify/api/types/ChipGroupItem.json).
