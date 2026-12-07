# ExistingFile

Arquivo que já está no servidor (edição de um registro com anexo): o campo
de arquivo o lista com link e botão de remover. Não passa por `upload`,
`accept` nem `maxSize`; conta no `maxFiles`.

```tsx
import type { ExistingFile } from "@geminexus/reactify";
```

## Definição

```ts
interface ExistingFile {
  /** Nome mostrado e usado no nome acessível do link e do botão de remover. */
  name: string;
  /** Endereço do arquivo; o link abre em nova aba. */
  url: string;
  /** Tamanho em bytes, para mostrar no `locale`; opcional. */
  size?: number;
}
```

## Citado pelos tipos

[FileFieldItem](https://geminexus.github.io/Reactify/api/tipos/FileFieldItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ExistingFile.json](https://geminexus.github.io/Reactify/api/types/ExistingFile.json).
