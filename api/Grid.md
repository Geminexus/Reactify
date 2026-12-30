# Grid

Grade que se ajusta sozinha à largura: quantas colunas couberem com a
largura mínima pedida, sem breakpoint e seguindo o contêiner (dentro de um
cartão ou de uma coluna, ela se ajusta ao espaço que tem). Para colunas
com proporção fixa (8 + 4), use `Row` e `Col`.

```tsx
import { Grid } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | Os itens da grade. |
| `minItemWidth` | `number \| string` | `16` | A menor largura de um item: a grade põe quantas colunas couberem com ao menos essa largura, sem breakpoint. Número é rem; texto, qualquer comprimento CSS. Padrão: 16 (rem). |
| `maxColumns` | `number` | — | O máximo de colunas, por mais larga que a grade fique. Sem ele, quantas couberem. |
| `gap` | `SpaceToken \| { x?: SpaceToken; y?: SpaceToken; }` | `"md"` | O espaço entre os itens: um token, ou um por eixo. Padrão: `"md"`. |
| `fit` | `"fit" \| "fill"` | `"fit"` | `fit` (padrão) estica os itens para ocupar a linha toda; `fill` mantém a largura das colunas mesmo com poucos itens (dois cartões não viram duas metades da tela). |
| `reveal` | `boolean \| RevealEffect` | `false` | Os itens entram em cascata quando a rolagem chega na grade (o `Reveal` com `stagger`): `true` usa o efeito padrão, ou escolha o efeito. O que já está à vista ao carregar não anima. Padrão: `false`. |
| `className` | `string` | — | Classes da raiz. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-fit` (`"fit" | "fill"`): O modo de encaixe (`fit`).

Tipos do kit citados: [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [RevealEffect](https://geminexus.github.io/Reactify/api/tipos/RevealEffect.md), [SpaceToken](https://geminexus.github.io/Reactify/api/tipos/SpaceToken.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Grid.json](https://geminexus.github.io/Reactify/api/Grid.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
