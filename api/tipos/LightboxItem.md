# LightboxItem

Um item da galeria: a imagem grande, o texto dela e a legenda.

```tsx
import type { LightboxItem } from "@geminexus/reactify";
```

## Definição

```ts
interface LightboxItem {
  /** A imagem em tela cheia (a versão em alta, quando há). */
  src: string;
  /** O texto da imagem, como no `<img>`; `""` quando a legenda já a descreve. */
  alt: string;
  /** Candidatos por densidade ou largura, como no `<img>`. */
  srcSet?: string;
  /** As larguras em que a imagem aparece, como no `<img>`. */
  sizes?: string;
  /** Legenda sob a imagem: o nome do produto, o crédito da foto. */
  caption?: ReactNode;
}
```

## Usado em

- [Lightbox](https://geminexus.github.io/Reactify/api/Lightbox.md): `items`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/LightboxItem.json](https://geminexus.github.io/Reactify/api/types/LightboxItem.json).
