# Section

Uma faixa de página: rótulo, título, descrição, ações e o conteúdo, com o
respiro vertical e a largura certos. É o bloco de uma página de
apresentação (recursos, preços, depoimentos, chamada final) e também de
uma página longa de app. A seção é o contêiner dos breakpoints do que vai
dentro (`@kit-md:`), e leva o título como nome (`aria-labelledby`).

```tsx
import { Section } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `eyebrow` | `ReactNode` | — | Rótulo curto acima do título ("Recursos", "Preços"). |
| `title` | `ReactNode` | — | O título da seção. Sem ele, a seção não tem cabeçalho (só o conteúdo). |
| `description` | `ReactNode` | — | Uma ou duas frases abaixo do título. |
| `actions` | `ReactNode` | — | Ações do cabeçalho (um "Ver todos", um par de botões). |
| `children` | `ReactNode` | — | O conteúdo da seção. |
| `align` | `"start" \| "center"` | `"start"` | O cabeçalho encostado no começo ou centrado. Padrão: `"start"`. |
| `tone` | `"plain" \| "muted" \| "inverse"` | `"plain"` | O fundo: `plain` (o da página), `muted` (a faixa suave que alterna com as vizinhas) ou `inverse` (a faixa escura de contraste, para a chamada final; o que vai dentro dela usa o tema escuro). Padrão: `"plain"`. |
| `spacing` | `"none" \| "sm" \| "md" \| "lg"` | `"lg"` | O respiro em cima e embaixo. Padrão: `"lg"`. |
| `width` | `ContainerWidth` | `"contained"` | A largura do conteúdo (a do `Container`). Padrão: `"contained"`. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | O nível do título (`h1` a `h6`). Padrão: 2. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<SectionPart>` | — | Classes por parte (`sectionParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-tone` (`"plain" | "muted" | "inverse"`): O fundo (`tone`).
  - `data-align` (`"start" | "center"`): O alinhamento do cabeçalho (`align`).
- `classNames.container`
- `classNames.header`
- `classNames.eyebrow`
- `classNames.title`
- `classNames.description`
- `classNames.actions`
- `classNames.content`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SectionPart](https://geminexus.github.io/Reactify/api/tipos/SectionPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Section.json](https://geminexus.github.io/Reactify/api/Section.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
