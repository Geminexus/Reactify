# SearchItem

Uma sugestão do `search`. Rótulo em nó pede `textValue`.

```tsx
import type { SearchItem } from "@geminexus/reactify";
```

## Definição

```ts
interface SearchItem {
  /** Chave estável. */
  id: string;
  label: ReactNode;
  /**
   * O texto da sugestão: nome acessível, destaque do termo e o que vai ao
   * campo no preenchimento. Padrão: o `label`, se for texto.
   */
  textValue?: string;
  /** Linha de apoio sob o rótulo. */
  description?: ReactNode;
  /** Ícone, avatar ou capa à frente. */
  media?: ReactNode;
  /** A sugestão leva a outra página: o item vira o link do `linkRenderer`. */
  href?: string;
  /**
   * Grupo: os do mesmo `group` ficam juntos, com o nome, na ordem da primeira
   * aparição. Texto, ou nó com o texto (`FieldOptionGroup`).
   */
  group?: string | FieldOptionGroup;
  /** Não se escolhe; texto é o motivo, mostrado e lido junto do item. */
  disabled?: boolean | string;
  /** A pessoa pode tirar a sugestão da lista (uma busca recente): ver `onItemRemove`. */
  removable?: boolean;
}
```

Tipos do kit citados: [FieldOptionGroup](https://geminexus.github.io/Reactify/api/tipos/FieldOptionGroup.md).

## Usado em

- [SearchField](https://geminexus.github.io/Reactify/api/SearchField.md): `render`

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SearchItem.json](https://geminexus.github.io/Reactify/api/types/SearchItem.json).
