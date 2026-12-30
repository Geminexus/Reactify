# Reveal

Conteúdo que entra com movimento quando a rolagem chega nele: seções de
uma página de apresentação, cartões de um painel, itens de uma grade. O
que já está à vista ao carregar não anima (nada pisca), e o que está
abaixo só espera escondido depois que o navegador assume: no HTML do
servidor, o conteúdo está inteiro e visível. No movimento reduzido, nada
se esconde nem se move.

```tsx
import { Reveal } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | O conteúdo que entra. Com `stagger`, cada filho direto entra na sua vez. |
| `effect` | `RevealEffect` | `"rise"` | Como o conteúdo chega: `rise` (sobe 12px com fade), `fade`, `scale` (cresce de 96%) ou `blur` (ganha foco). Padrão: `"rise"`. |
| `delay` | `number` | `0` | Espera antes de entrar, em ms. Padrão: 0. |
| `stagger` | `boolean \| number` | `false` | Os filhos diretos entram em sequência: `true` usa 40 ms entre um e outro; um número, esse intervalo em ms. A cascata para no oitavo passo. Padrão: `false` (o bloco entra inteiro). |
| `once` | `boolean` | `true` | Anima só na primeira vez à vista. Com `false`, o conteúdo volta a esperar quando sai da tela e entra de novo. Padrão: `true`. |
| `threshold` | `number` | `0.15` | Fração do bloco que precisa estar à vista para entrar (0 a 1). Padrão: 0.15. |
| `className` | `string` | — | Classes da raiz. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onReveal` | `() => void` | Chamada quando o conteúdo entra (para começar um contador, um vídeo). |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-reveal` (`"pending" | "shown"`): `pending` enquanto o conteúdo espera fora da tela; `shown` depois de entrar. Sem o atributo, o conteúdo já estava à vista ao carregar e não animou.
  - `data-effect` (`"rise" | "fade" | "scale" | "blur"`): O efeito em vigor (`effect`).
  - `data-stagger`: Os filhos entram em sequência (`stagger`).

Tipos do kit citados: [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [RevealEffect](https://geminexus.github.io/Reactify/api/tipos/RevealEffect.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Reveal.json](https://geminexus.github.io/Reactify/api/Reveal.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
