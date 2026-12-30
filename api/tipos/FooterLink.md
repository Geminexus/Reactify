# FooterLink

Um link do rodapé.

```tsx
import type { FooterLink } from "@geminexus/reactify";
```

## Definição

```ts
interface FooterLink {
  /** O texto do link. */
  label: ReactNode;
  /** O destino. Passa pelo `linkRenderer` do `KitProvider`. */
  href: string;
  /**
   * O link sai do site: abre em nova aba e o leitor de tela é avisado. Sem
   * valor, o kit decide pelo `href` (`isExternalHref`: outro host ou esquema).
   */
  external?: boolean | undefined;
  /** Selo ao lado do texto ("Novo", "Contratando"). */
  badge?: ReactNode | undefined;
}
```

## Usado em

- [Footer](https://geminexus.github.io/Reactify/api/Footer.md): `legal`

## Citado pelos tipos

[FooterColumn](https://geminexus.github.io/Reactify/api/tipos/FooterColumn.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FooterLink.json](https://geminexus.github.io/Reactify/api/types/FooterLink.json).
