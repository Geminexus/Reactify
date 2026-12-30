# FooterSocialLink

Um link de rede social: só o ícone à vista, com o nome para o leitor de tela.

```tsx
import type { FooterSocialLink } from "@geminexus/reactify";
```

## Definição

```ts
interface FooterSocialLink {
  /** O nome acessível do link ("Instagram da Loja Aurora"). Obrigatório: o ícone não fala. */
  label: string;
  href: string;
  /** O ícone (elemento de qualquer biblioteca). */
  icon: ReactNode;
}
```

## Usado em

- [Footer](https://geminexus.github.io/Reactify/api/Footer.md): `social`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FooterSocialLink.json](https://geminexus.github.io/Reactify/api/types/FooterSocialLink.json).
