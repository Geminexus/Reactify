# AccordionItem

Um item do `Accordion`, para escrever os itens como `children` em vez de
`items`. Só funciona dentro de um `Accordion`.

```tsx
import { AccordionItem } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode \| ((state: AccordionItemState) => ReactNode)` | — | O conteúdo do painel; em função, recebe `{ open, close, toggle }`. |
| `id` (obrigatória) | `string` | — | Chave estável do item: é o que `value` e `defaultValue` guardam. |
| `className` | `string` | — | Classes do item (a raiz dele), só nesta instância. |
| `title` (obrigatória) | `ReactNode` | — | O título, sempre à vista. |
| `prependIcon` | `ReactNode` | — | Ícone antes do título. |
| `disabled` | `boolean` | — | Não abre nem fecha. |
| `description` | `ReactNode` | — | Linha de apoio abaixo do título, também sempre à vista. |
| `append` | `ReactNode` | — | Conteúdo depois do título, antes da seta (um `Chip` de status, uma contagem). Fica dentro do botão do cabeçalho: não ponha nada clicável. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [AccordionItemState](https://geminexus.github.io/Reactify/api/tipos/AccordionItemState.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/AccordionItem.json](https://geminexus.github.io/Reactify/api/AccordionItem.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
