# PricingCard

Um plano numa tabela de preços: nome, para quem serve, preço na moeda do
app, o botão e a lista do que inclui. Vários lado a lado numa `Grid`
formam a seção de preços; `featured` destaca o recomendado. O preço em
número segue a `currency` e o `locale` do `KitProvider`.

```tsx
import { PricingCard } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `name` (obrigatória) | `ReactNode` | — | O nome do plano ("Essencial"). |
| `description` | `ReactNode` | — | Para quem ele serve, em uma frase. |
| `price` (obrigatória) | `number \| ReactNode` | — | O preço: um número (formatado na moeda do `KitProvider`; 0 mostra `messages.pricingFree`) ou um texto próprio ("Sob consulta"). |
| `period` | `ReactNode` | — | O período do preço ("/mês", "por usuário ao mês"). Só com preço em número maior que 0. |
| `previousPrice` | `number` | — | O preço cheio, riscado ao lado do atual (a promoção, o anual com desconto). |
| `features` | `readonly (string \| PricingFeature)[]` | — | O que o plano inclui: textos, ou itens com `included: false` para o que ele não tem. |
| `action` | `ReactNode` | — | O botão do plano (um `Button` com `href`). |
| `footnote` | `ReactNode` | — | Texto pequeno no fim ("Cobrado anualmente"). |
| `featured` | `boolean \| string` | `false` | O plano recomendado: ganha o fio da cor primária e o selo. `true` usa `messages.pricingFeatured` ("Mais escolhido"); um texto troca o selo. |
| `children` | `ReactNode` | — | Conteúdo livre entre o botão e a lista. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | O nível do nome do plano. Padrão: 3. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<PricingCardPart>` | — | Classes por parte (`pricingCardParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-featured`: O plano em destaque (`featured`).
- `classNames.badge`
- `classNames.header`
- `classNames.name`
- `classNames.description`
- `classNames.price`
- `classNames.amount`
- `classNames.period`
- `classNames.action`
- `classNames.features`
- `classNames.feature`
  - `data-included`: O item faz parte do plano.
- `classNames.featureIcon`
- `classNames.footnote`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [PricingCardPart](https://geminexus.github.io/Reactify/api/tipos/PricingCardPart.md), [PricingFeature](https://geminexus.github.io/Reactify/api/tipos/PricingFeature.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/PricingCard.json](https://geminexus.github.io/Reactify/api/PricingCard.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
