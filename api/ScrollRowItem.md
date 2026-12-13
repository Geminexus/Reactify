# ScrollRowItem

Um item da `ScrollRow` com valor e estado. Ponha-o como **filho direto** da
fileira: ela o desenha como o `li` (a parte `item`), com as props nativas,
o `data-selected` e o estado para o conteúdo em função. Marcar é explícito,
pelo `select()`: o clique no item não marca sozinho, e um botão secundário
dentro do card não marca. O estado anunciado é do controle de dentro
(`selected` no `Chip`, `aria-current` no link).

```tsx
import { ScrollRowItem } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` | `string` | — | Valor do item na seleção. Único na fileira. |
| `disabled` | `boolean \| string` | — | Não se marca; `string` é o motivo, repassado ao conteúdo: o `Button` ou o `Chip` de dentro o mostra com `disabled={disabled}`. `true` também tira o item das setas do teclado; com motivo, ele fica. |
| `children` (obrigatória) | `ReactNode \| ((state: ScrollRowItemState) => ReactNode)` | — | O conteúdo, ou uma função do estado (`selected`, `select`, `disabled`, `reveal`). |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ScrollRowItemState](https://geminexus.github.io/Reactify/api/tipos/ScrollRowItemState.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ScrollRowItem.json](https://geminexus.github.io/Reactify/api/ScrollRowItem.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
