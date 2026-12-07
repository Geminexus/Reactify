# NavItemLabel

O rótulo visível do item. Com contagem, ele sai da árvore acessível e o
nome completo vai em `sr-only` (sem `aria-label`, que não pode divergir do
texto visível).

```tsx
import { NavItemLabel } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `string` | — |  |
| `badge` (obrigatória) | `number` | — |  |
| `className` | `string` | — |  |

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/NavItemLabel.json](https://geminexus.github.io/Reactify/api/NavItemLabel.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
