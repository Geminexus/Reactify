# Feature

Um recurso, benefício ou passo: ícone num quadro tonal, título e uma
frase. Vários deles numa `Grid` formam a seção de recursos de uma página
de apresentação ou o "como funciona" de uma tela vazia. Sem moldura: para
o bloco com quadro, ponha-o dentro de um `Card`.

```tsx
import { Feature } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | — | O ícone do recurso, num quadro tonal. |
| `title` (obrigatória) | `ReactNode` | — | O nome do recurso. |
| `description` | `ReactNode` | — | Uma ou duas frases sobre ele. |
| `href` | `string` | — | Com `href`, o título vira link e o bloco inteiro fica clicável. |
| `children` | `ReactNode` | — | Conteúdo livre abaixo da descrição (uma lista, um "Saiba mais"). |
| `layout` | `"vertical" \| "horizontal"` | `"vertical"` | O ícone em cima (`vertical`) ou ao lado do texto (`horizontal`). Padrão: `"vertical"`. |
| `color` | `KitColor` | `"primary"` | O tom do quadro do ícone: um tom do kit ou uma cor CSS. Padrão: `"primary"`. |
| `centered` | `boolean` | `false` | Texto centrado (só no `vertical`). Padrão: `false`. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | O nível do título. Padrão: 3. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<FeaturePart>` | — | Classes por parte (`featureParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-layout` (`"vertical" | "horizontal"`): A forma em vigor (`layout`).
- `classNames.icon`
- `classNames.body`
- `classNames.title`
- `classNames.description`
- `classNames.link`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [FeaturePart](https://geminexus.github.io/Reactify/api/tipos/FeaturePart.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Feature.json](https://geminexus.github.io/Reactify/api/Feature.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
