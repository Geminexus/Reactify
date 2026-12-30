# ButtonToggleItem

Um item do `ButtonToggle`: o valor, o rótulo, o ícone e o bloqueio.

```tsx
import type { ButtonToggleItem } from "@geminexus/reactify";
```

## Definição

```ts
interface ButtonToggleItem {
  /** Valor que entra na lista do grupo quando o item está marcado. Único no grupo. */
  value: string;
  /**
   * Rótulo do item: texto ou nó (um selo ao lado do nome). Com `iconOnly`,
   * o texto vira o nome acessível e a dica; com nó, passe o `textValue`.
   */
  label: ReactNode;
  /** O texto do `label` quando ele é um nó: o nome acessível e a dica do só ícone. */
  textValue?: string;
  /** Ícone antes do rótulo (decorativo). Obrigatório com `iconOnly`. */
  icon?: ReactNode;
  /**
   * Contagem ao lado do rótulo (quantos itens o filtro tem), em número
   * tabular. Entra no nome acessível ("Pendentes 12").
   */
  count?: number;
  /**
   * Bloqueia o item. `true` o tira das setas. Texto não vazio é o motivo: o
   * item segue nas setas e não tem `aria-disabled` (o grupo o pularia); o
   * motivo abre num tooltip (mouse, foco e toque) e a descrição acessível
   * anuncia "Indisponível: <motivo>" (`unavailableReason` das mensagens).
   */
  disabled?: boolean | string;
}
```

## Usado em

- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `items`, `itemProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ButtonToggleItem.json](https://geminexus.github.io/Reactify/api/types/ButtonToggleItem.json).
