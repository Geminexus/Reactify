# Timeline

Uma sequência de acontecimentos no tempo, ligados por uma linha: o
histórico de um pedido, a atividade de um cliente, as etapas de uma
entrega (com `current` no ponto de agora e `pending` no que falta). É uma
lista ordenada; cada ponto tem título, quando, detalhe e conteúdo livre.

Para etapas que a pessoa percorre e preenche, use o `Stepper`.

```tsx
import { Timeline } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `readonly TimelineItem[]` | — | Os pontos, na ordem em que aparecem. |
| `color` | `KitColor` | `"primary"` | O tom dos marcadores. Padrão: `"primary"`. |
| `size` | `"sm" \| "md"` | — | O tamanho do marcador: `sm` (ponto de 10px, histórico denso) ou `md` (28px, com ícone). Padrão: `"md"` com algum ícone, `"sm"` sem. |
| `density` | `KitDensity` | `"default"` | O espaço entre os pontos: `compact` (registro denso), `default` ou `comfortable`. Padrão: `"default"`. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | — | O nível do título de cada ponto, quando é título de navegação; sem ele, texto. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<TimelinePart>` | — | Classes por parte (`timelineParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.item`
  - `data-current`: O ponto em que a história está agora (`current`).
  - `data-pending`: Ainda não aconteceu (`pending`).
- `classNames.marker`
- `classNames.line`
- `classNames.body`
- `classNames.title`
- `classNames.time`
- `classNames.description`
- `classNames.content`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [TimelineItem](https://geminexus.github.io/Reactify/api/tipos/TimelineItem.md), [TimelinePart](https://geminexus.github.io/Reactify/api/tipos/TimelinePart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Timeline.json](https://geminexus.github.io/Reactify/api/Timeline.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
