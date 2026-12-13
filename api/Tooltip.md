# Tooltip

Dica ao passar o mouse ou focar. Funciona solta (traz o provider) e,
dentro do `KitProvider`, usa o provider dele, que agrupa as dicas.
As props nativas (`id`, `aria-*`, eventos) e a `ref` vão ao balão.
Na chave `Tooltip` do `KitProvider.defaults` e do `KitDefaults`, `delay` e
`align` valem como padrão (a instância vence) e `className` e `classNames`
somam às da instância.

```tsx
import { Tooltip } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `content` (obrigatória) | `ReactNode` | — | Texto curto que complementa o elemento (nunca a única forma de ler algo essencial). |
| `children` (obrigatória) | `ReactElement` | — | O elemento que recebe o foco ou o mouse; um só, interativo. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"top"` | Lado do elemento em que o tooltip abre (troca sozinho sem espaço). Padrão: `top`. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Alinhamento do balão no lado escolhido. Padrão: `center`. |
| `delay` | `number` | — | Atraso, em ms, entre o mouse chegar ao elemento e a dica abrir. Padrão: 300. É comportamento, não animação: as durações de animação seguem só os tokens. Dentro do `KitProvider`, as dicas formam um grupo: depois de uma abrir, a vizinha abre na hora. Não vale para o `TruncatedText` (constante própria). |
| `disabled` | `boolean` | `false` | Desliga a dica sem tirar o elemento da árvore: quem alterna a dica (o item do rail recolhido e expandido) mantém o elemento, e o foco, no lugar. |
| `open` | `boolean` | — | Controlado. Sem `open`, a dica guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Estado inicial sem `open`. Padrão: `false`. |
| `openOnClick` | `boolean` | `false` | Abre também no clique e no toque, onde não há hover. O `onClick` do elemento continua valendo. Padrão: `false` (o clique fecha a dica). |
| `className` | `string` | — | Classes extras no balão; vencem as do kit no merge. Cor e estilo vão aqui, com tokens: `bg-primary text-primary-foreground`. |
| `classNames` | `ClassNames<TooltipPart>` | — | Classes por parte (`tooltipParts`): `arrow`, a seta. Acompanhe a cor do balão: `bg-primary fill-primary`. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (mouse, foco, clique com `openOnClick`, Esc, clique fora). |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.arrow`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [TooltipPart](https://geminexus.github.io/Reactify/api/tipos/TooltipPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Tooltip.json](https://geminexus.github.io/Reactify/api/Tooltip.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
