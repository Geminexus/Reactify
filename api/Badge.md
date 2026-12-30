# Badge

Selo sobre o canto de qualquer conteúdo: a contagem do que espera a pessoa
(notificações no sino, itens no carrinho, pendências numa aba) ou só um
ponto de novidade. O número segue o `locale`, para no `max` ("99+") e some
no zero; o selo entra e sai animado e ganha um anel na cor da superfície,
para se destacar do que cobre. Sem `children`, vai em linha.

Para o rótulo em linha com mais peso (situação, filtro, etiqueta), use o
`Chip`; para o estado de algo com texto ao lado, o `StatusDot`.

```tsx
import { Badge } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | O conteúdo que recebe o selo no canto: um botão de ícone, um avatar, uma aba. Sem ele, o selo vai em linha, no fluxo do texto (ao lado de um rótulo de menu, num título). |
| `content` | `ReactNode` | — | O que o selo mostra. Número é contagem: passa pelo `max`, é formatado pelo `locale` e some no zero (salvo `showZero`). Texto ou nó ("novo", um ícone) aparece como veio. Sem `content` e sem `dot`, não há selo. |
| `max` | `number` | `99` | O teto da contagem visível: acima dele, o selo mostra "99+". Padrão: `99`. |
| `dot` | `boolean` | `false` | Só um ponto, sem texto: há novidade, sem dizer quanta. Padrão: `false`. |
| `showZero` | `boolean` | `false` | Mostra o selo com a contagem em zero. Padrão: `false` (o zero some). |
| `invisible` | `boolean` | `false` | Esconde o selo (animado), sem tirar o conteúdo. Padrão: `false`. |
| `color` | `KitColor` | `"primary"` | Um tom do kit ou uma cor CSS. Padrão: `"primary"`. |
| `variant` | `"flat" \| "tonal" \| "outlined"` | `"flat"` | O estilo do selo. Padrão: `"flat"` (cheio). |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | O tamanho do selo. Padrão: `"md"`. |
| `placement` | `BadgePlacement` | `"top-end"` | O canto do conteúdo em que o selo fica. Padrão: `"top-end"`. |
| `overlap` | `BadgeOverlap` | `"rectangular"` | A forma do conteúdo: `"circular"` leva o selo para cima da borda do círculo (avatar redondo, botão de ícone redondo), em vez do canto da caixa. Padrão: `"rectangular"`. |
| `offset` | `number \| readonly [ number, number ]` | — | Ajuste fino da posição, em px: um número vale para os dois eixos, o par é `[horizontal, vertical]`. Positivo leva o selo para dentro do conteúdo; negativo, para fora. |
| `pulse` | `boolean` | `false` | Uma onda sai do selo, em laço: use só para a novidade que pede atenção agora. Parada no movimento reduzido. Padrão: `false`. |
| `label` | `string \| PluralForms` | — | O que o leitor de tela lê no lugar do texto do selo. Um texto ("Novas mensagens") ou as formas do plural da contagem (`#` vira o número exato, sem o teto do `max`). Sem ele, o texto do selo é lido como está, depois do conteúdo; o ponto (`dot`) sem `label` é só visual. @example label={{ one: "# notificação", other: "# notificações" }} |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<BadgePart>` | — | Classes por parte (`badgeParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-inline`: Sem `children`: o selo vai em linha, no fluxo.
- `classNames.indicator`
  - `data-invisible`: O selo está escondido: `invisible`, ou a contagem é zero sem `showZero`.
  - `data-dot`: O selo é um ponto (`dot`), sem texto.
  - `data-placement` (`"top-end" | "top-start" | "bottom-end" | "bottom-start"`): O canto do conteúdo em que o selo fica (`placement`).
- `classNames.content`
  - `data-pulse`: O selo pulsa (`pulse`): há novidade agora.

Tipos do kit citados: [BadgeOverlap](https://geminexus.github.io/Reactify/api/tipos/BadgeOverlap.md), [BadgePart](https://geminexus.github.io/Reactify/api/tipos/BadgePart.md), [BadgePlacement](https://geminexus.github.io/Reactify/api/tipos/BadgePlacement.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [PluralForms](https://geminexus.github.io/Reactify/api/tipos/PluralForms.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Badge.json](https://geminexus.github.io/Reactify/api/Badge.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
