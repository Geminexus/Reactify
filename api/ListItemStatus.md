# ListItemStatus

Situação do item (em geral um `Chip`). De `sm` do contêiner para cima fica
na ponta, na linha do título; abaixo, passa para uma linha própria, da
coluna do texto até a borda. É um elemento só, posicionado por CSS.

```tsx
import { ListItemStatus } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ListItemStatus.json](https://geminexus.github.io/Reactify/api/ListItemStatus.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
