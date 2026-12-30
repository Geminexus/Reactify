# Marquee

Faixa que anda sozinha, em laço: logos de clientes, selos, depoimentos
curtos. A lista é desenhada duas vezes para o laço não ter emenda; a
segunda cópia fica fora do leitor de tela e do Tab. No movimento reduzido
a faixa não anda: os itens quebram de linha, todos à vista.

É enfeite: nada que a pessoa precise ler ou clicar com pressa vai aqui.

```tsx
import { Marquee } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | Os itens da faixa (logos, depoimentos curtos, selos). |
| `duration` | `number` | `40` | Quanto uma volta completa leva, em segundos. Padrão: 40. |
| `direction` | `"left" \| "right"` | `"left"` | Para onde a faixa anda. Padrão: `"left"`. |
| `pauseOnHover` | `boolean` | `true` | Para enquanto o mouse ou o foco estão em cima. Padrão: `true`. |
| `fade` | `boolean` | `true` | Esmaece as duas pontas, para os itens entrarem e saírem aos poucos. Padrão: `true`. |
| `align` | `"center" \| "stretch"` | `"center"` | O alinhamento dos itens na altura da faixa: `center`, ou `stretch` para cartões de mesma altura. Padrão: `"center"`. |
| `gap` | `number` | `3` | O espaço entre os itens, em rem. Padrão: 3. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<MarqueePart>` | — | Classes por parte (`marqueeParts`): `track` (a faixa que anda) e `item`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-direction` (`"left" | "right"`): O sentido (`direction`).
  - `data-pause-on-hover`: Para com o mouse ou o foco em cima (`pauseOnHover`).
- `classNames.track`
- `classNames.item`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [MarqueePart](https://geminexus.github.io/Reactify/api/tipos/MarqueePart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Marquee.json](https://geminexus.github.io/Reactify/api/Marquee.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
