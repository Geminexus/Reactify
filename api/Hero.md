# Hero

A abertura de uma página de apresentação: rótulo, título grande, descrição,
ações e a mídia, centrados ou lado a lado, com um desenho de fundo
opcional. O título usa o papel `hero` (fluido: cresce com a tela) e é o
`h1` da página por padrão.

```tsx
import { Hero } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `eyebrow` | `ReactNode` | — | Selo ou rótulo acima do título (um `Chip` "Novo", o nome do produto). |
| `title` (obrigatória) | `ReactNode` | — | A promessa da página, em uma frase. |
| `description` | `ReactNode` | — | Uma ou duas frases que explicam o título. |
| `actions` | `ReactNode` | — | As ações: a principal e, no máximo, uma secundária. |
| `note` | `ReactNode` | — | Texto pequeno abaixo das ações ("Sem cartão de crédito"). |
| `media` | `ReactNode` | — | A imagem, a captura do produto ou uma peça viva. |
| `layout` | `"center" \| "split"` | `"center"` | A forma: `center` (texto centrado e a mídia embaixo) ou `split` (texto e mídia lado a lado; empilha quando o contêiner estreita). Padrão: `"center"`. |
| `backdrop` | `"none" \| "grid" \| "dots" \| "glow"` | `"none"` | O desenho de fundo, que some para as bordas: `grid` (malha de fios), `dots` (pontos) ou `glow` (um clarão suave da cor primária no topo). Decorativo. Padrão: `"none"`. |
| `width` | `ContainerWidth` | `"contained"` | A largura do conteúdo (a do `Container`). Padrão: `"contained"`. |
| `headingLevel` | `1 \| 2 \| 3` | `1` | O nível do título. Padrão: 1 (o título da página). |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<HeroPart>` | — | Classes por parte (`heroParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-layout` (`"center" | "split"`): A forma em vigor (`layout`).
  - `data-backdrop` (`"none" | "grid" | "dots" | "glow"`): O desenho de fundo (`backdrop`).
- `classNames.backdrop`
- `classNames.container`
- `classNames.body`
- `classNames.eyebrow`
- `classNames.title`
- `classNames.description`
- `classNames.actions`
- `classNames.note`
- `classNames.media`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [HeroPart](https://geminexus.github.io/Reactify/api/tipos/HeroPart.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Hero.json](https://geminexus.github.io/Reactify/api/Hero.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
