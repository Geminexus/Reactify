# NavItemLabel

O rótulo visível do item, num nó só: o texto fica na árvore acessível e só a
contagem positiva vai em `sr-only`, como sufixo (`messages.navItemCount` ou
`messages.navItemTotal`): o nome sai "Pedidos, 3 pendentes" sem repetir o
rótulo no DOM. Vale também para o rótulo em nó, que dá o nome pelo próprio
conteúdo.

```tsx
import { NavItemLabel } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `ReactNode` | — |  |
| `badge` (obrigatória) | `number` | — |  |
| `count` | `number` | — |  |
| `className` | `string` | — |  |

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/NavItemLabel.json](https://geminexus.github.io/Reactify/api/NavItemLabel.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
