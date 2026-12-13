# DescriptionListItem

Um par da `DescriptionList`: o rótulo (o termo) e o valor (a definição).

```tsx
import type { DescriptionListItem } from "@geminexus/reactify";
```

## Definição

```ts
interface DescriptionListItem {
  /** O nome do dado ("Cliente", "Prazo de entrega"). Texto ou nó (com selo, ênfase). */
  label: ReactNode;
  /**
   * O dado. Texto ou nó (um `Chip` de situação, um link, um `Avatar`). Vazio
   * (`undefined`, `null` ou `""`) aparece como "—" e é lido como sem valor.
   */
  value?: ReactNode;
  /** A chave do par na lista. Padrão: a posição. Passe-a quando a lista muda de ordem. */
  id?: string | number;
  /** Ícone antes do rótulo (`<CalendarIcon aria-hidden />`), de qualquer biblioteca. */
  icon?: ReactNode;
  /** Ocupa a linha inteira da grade, com `columns` acima de 1 (endereço, observação). */
  fullWidth?: boolean;
  /** Classes extras só neste par (o elemento que junta o rótulo e o valor). */
  className?: string;
}
```

## Usado em

- [DescriptionList](https://geminexus.github.io/Reactify/api/DescriptionList.md): `items`

## Citado pelos tipos

[DescriptionListSlotVars](https://geminexus.github.io/Reactify/api/tipos/DescriptionListSlotVars.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DescriptionListItem.json](https://geminexus.github.io/Reactify/api/types/DescriptionListItem.json).
