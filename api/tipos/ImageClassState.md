# ImageClassState

O estado que a função de cada parte em `classNames` recebe, com os nomes
dos `data-*` da raiz (`imageStates`).

```tsx
import type { ImageClassState } from "@geminexus/reactify";
```

## Definição

```ts
interface ImageClassState {
  loading: boolean;
  error: boolean;
}
```

## Usado em

- [Image](https://geminexus.github.io/Reactify/api/Image.md): `classNames`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ImageClassState.json](https://geminexus.github.io/Reactify/api/types/ImageClassState.json).
