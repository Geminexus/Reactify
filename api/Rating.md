# Rating

Nota em estrelas. Por padrão a pessoa escolhe: é um grupo de opções (uma
parada de Tab, setas para mudar, clicar de novo na mesma estrela limpa),
controlado (`value` + `onValueChange`) ou não (`defaultValue`). Com
`readonly`, só mostra a nota, com fração, como uma imagem com o texto
"4,5 de 5".

```tsx
import { Rating } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` | `number` | — | A nota, controlada pelo app. Use com `onValueChange`. No `readonly` aceita fração (4.5). |
| `defaultValue` | `number` | `0` | A nota de início, sem controlar. Padrão: 0 (nenhuma). |
| `max` | `number` | `5` | Quantas estrelas. Padrão: 5. |
| `readonly` | `boolean` | `false` | Só mostra a nota, sem escolher: a média de um produto, a nota de um depoimento. A fração aparece (4.5 enche metade da quinta estrela). |
| `disabled` | `boolean` | `false` | Não aceita escolha. |
| `label` | `string` | — | O nome do grupo ("Avalie a entrega"). Sem ele, o leitor de tela ouve só a nota. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | O tamanho da estrela. Padrão: `"md"`. |
| `color` | `KitColor` | `"warning"` | Um tom do kit ou uma cor CSS. Padrão: `"warning"` (o âmbar das estrelas). |
| `name` | `string` | — | O `name` do campo, para enviar a nota num formulário nativo. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<RatingPart>` | — | Classes por parte (`ratingParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(value: number) => void` | Recebe a nota escolhida; clicar de novo na mesma estrela limpa (0). |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-readonly`: Só mostra a nota (`readonly`).
  - `data-disabled`: Desabilitado (`disabled`).
- `classNames.item`
  - `data-filled`: A estrela está cheia (até a nota, ou até o hover).
- `classNames.icon`
- `classNames.fill`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [RatingPart](https://geminexus.github.io/Reactify/api/tipos/RatingPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Rating.json](https://geminexus.github.io/Reactify/api/Rating.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
