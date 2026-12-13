# ListItemMedia

Mídia antes do texto (avatar, miniatura, placa com ícone ou código), ocupando todas as linhas.

```tsx
import { ListItemMedia } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |
| `size` | `ListMediaSize` | `"md"` |  |
| `frame` | `ListMediaFrame` | `"plate"` |  |
| `accent` | `ListAccent` | — |  |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ListAccent](https://geminexus.github.io/Reactify/api/tipos/ListAccent.md), [ListMediaFrame](https://geminexus.github.io/Reactify/api/tipos/ListMediaFrame.md), [ListMediaSize](https://geminexus.github.io/Reactify/api/tipos/ListMediaSize.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ListItemMedia.json](https://geminexus.github.io/Reactify/api/ListItemMedia.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
