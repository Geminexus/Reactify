# FileUpload

Sobe um arquivo e informa o progresso de 0 a 1 (o `upload` do campo de arquivo).

```tsx
import type { FileUpload } from "@geminexus/reactify";
```

## Definição

```ts
type FileUpload = (file: File, onProgress: (ratio: number) => void) => Promise<void>;
```

## Usado em

- [FileField](https://geminexus.github.io/Reactify/api/FileField.md): `upload`

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FileUpload.json](https://geminexus.github.io/Reactify/api/types/FileUpload.json).
