# NavIconBadge

O ícone do item com o selo da contagem por cima, no canto do fim (rail e
BottomNav). A pendência (`badge`) vence o total (`count`).

```tsx
import { NavIconBadge } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `icon` (obrigatória) | `ReactNode` | — |  |
| `label` (obrigatória) | `string` | — | Sem `icon`, a inicial do texto do rótulo ocupa o lugar dele. |
| `badge` (obrigatória) | `number` | — |  |
| `count` | `number` | — |  |

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/NavIconBadge.json](https://geminexus.github.io/Reactify/api/NavIconBadge.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
