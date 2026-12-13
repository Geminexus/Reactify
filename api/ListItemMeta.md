# ListItemMeta

Dado curto na ponta (data, contagem, indicador, código). No padrão
(`metaLayout="inline"` do `ListItem`), fica na linha do título e nunca
desce. Com `metaLayout="column"`, numa coluna própria que ocupa as linhas
do título e da descrição: o conteúdo corre em linha, alinhado à ponta; cada
filho de bloco (`div`) é uma linha, e a segunda (o pacote sob o código)
desce ao lado da descrição, sem invadi-la.

```tsx
import { ListItemMeta } from "@geminexus/reactify";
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

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ListItemMeta.json](https://geminexus.github.io/Reactify/api/ListItemMeta.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
