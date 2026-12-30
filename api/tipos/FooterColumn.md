# FooterColumn

Uma coluna de links do rodapé.

```tsx
import type { FooterColumn } from "@geminexus/reactify";
```

## Definição

```ts
interface FooterColumn {
  /** O título da coluna ("Produto", "Empresa"). */
  title: ReactNode;
  links: readonly FooterLink[];
}
```

Tipos do kit citados: [FooterLink](https://geminexus.github.io/Reactify/api/tipos/FooterLink.md).

## Usado em

- [Footer](https://geminexus.github.io/Reactify/api/Footer.md): `columns`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FooterColumn.json](https://geminexus.github.io/Reactify/api/types/FooterColumn.json).
