# ListItemCover

Capa do item. No cartão da grade (`layout="grid"`), fica no topo, de ponta
a ponta, com o raio do cartão; nas linhas (e fora da `List`), vira a
miniatura na casa da mídia, no tamanho de `size` (padrão `lg`, 56px). Em
geral uma `Image` com `aspect` e `alt=""` (o título já nomeia o item). O
link esticado do título a cobre: o clique nela abre o item. Desabilitado, a
capa esmaece como a mídia.

```tsx
import { ListItemCover } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |
| `size` | `ListCoverSize` | `"lg"` |  |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ListCoverSize](https://geminexus.github.io/Reactify/api/tipos/ListCoverSize.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ListItemCover.json](https://geminexus.github.io/Reactify/api/ListItemCover.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
