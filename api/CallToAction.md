# CallToAction

A faixa de chamada no fim de uma página de apresentação: o convite, uma
frase e as ações, num painel destacado ou na largura toda, centrada ou
dividida com uma imagem. As ações são `ActionConfig` (ou os seus botões), e
o `children` recebe um campo de e-mail em linha. É uma `section` nomeada
pelo título.

```tsx
import { CallToAction } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `eyebrow` | `ReactNode` | — | Rótulo acima do título ("Comece hoje", um `Chip`). |
| `title` (obrigatória) | `ReactNode` | — | O convite, em uma frase. |
| `description` | `ReactNode` | — | Uma frase que tira a última dúvida. |
| `actions` | `readonly CallToActionAction[] \| ReactNode` | — | As ações. Uma lista de `ActionConfig` vira os botões do kit (a primeira em destaque, as outras em contorno; `href` navega, `onSelect` que devolve promessa fica em andamento); um nó entra como veio (os seus `Button`). @example actions={[{ label: "Começar grátis", href: "/cadastro" }, { label: "Falar com vendas", href: "/contato" }]} |
| `children` | `ReactNode` | — | Conteúdo no lugar das ações ou depois delas: o campo de e-mail em linha, um formulário curto. |
| `note` | `ReactNode` | — | Texto pequeno no fim ("Sem cartão de crédito. Cancele quando quiser."). |
| `media` | `ReactNode` | — | A imagem ou a peça ao lado do texto. Só aparece no `layout="split"`, a partir do breakpoint `md` do contêiner; abaixo dele, vai para baixo do texto. |
| `layout` | `"centered" \| "split"` | `"centered"` | A forma: `centered` (tudo no centro) ou `split` (texto de um lado e as ações, ou a `media`, do outro; empilha quando o contêiner estreita). Padrão: `"centered"`. |
| `variant` | `"card" \| "plain"` | `"card"` | A superfície: `card` (um painel de cantos arredondados, dentro das calhas da página) ou `plain` (a faixa na largura toda, sem painel). Padrão: `"card"`. |
| `color` | `"neutral" \| "primary" \| "inverse"` | `"neutral"` | A cor da superfície: `neutral` (o tonal neutro; no `plain`, sem fundo), `primary` (a cor da marca, com o texto e os botões no par de contraste dela) ou `inverse` (o tema escuro, qualquer que seja o da página). Padrão: `"neutral"`. |
| `backdrop` | `KitBackdrop` | `"none"` | O desenho de fundo, o mesmo do `Hero`: `grid`, `dots` ou `glow`. Decorativo. Padrão: `"none"`. |
| `width` | `ContainerWidth` | `"contained"` | A largura do conteúdo (a do `Container`). Padrão: `"contained"`. |
| `headingLevel` | `HeadingLevel` | `2` | O nível do título. Padrão: 2. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<CallToActionPart>` | — | Classes por parte (`callToActionParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-layout` (`"centered" | "split"`): A forma em vigor (`layout`).
  - `data-variant` (`"card" | "plain"`): A superfície (`variant`).
  - `data-color` (`"neutral" | "primary" | "inverse"`): A cor da superfície (`color`).
  - `data-backdrop` (`"none" | "grid" | "dots" | "glow"`): O desenho de fundo (`backdrop`).
- `classNames.container`
- `classNames.panel`
- `classNames.backdrop`
- `classNames.body`
- `classNames.eyebrow`
- `classNames.title`
- `classNames.description`
- `classNames.actions`
- `classNames.action`
- `classNames.content`
- `classNames.note`
- `classNames.media`

Tipos do kit citados: [CallToActionAction](https://geminexus.github.io/Reactify/api/tipos/CallToActionAction.md), [CallToActionPart](https://geminexus.github.io/Reactify/api/tipos/CallToActionPart.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitBackdrop](https://geminexus.github.io/Reactify/api/tipos/KitBackdrop.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/CallToAction.json](https://geminexus.github.io/Reactify/api/CallToAction.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
