# Carousel

Carrossel: um slide por vez (ou alguns, com `slidesPerView`), com gesto
(dedo, trackpad e arraste do mouse), setas, indicadores, laço e troca
automática com pausa. Cada filho direto é um slide de mesma altura. A
rolagem é a nativa do navegador, com `scroll-snap`: funciona sem JS e no
servidor sai já na largura certa.

Segue o padrão ARIA de carrossel: a raiz e cada slide têm papel e posição
("2 de 5"), as setas e os pontos são botões com nome, os pontos são uma
parada de Tab (as setas do teclado andam entre eles) e a troca automática
para no hover, no foco e por um botão próprio.

Para uma fileira livre de muitos itens (chips, capas, cards que não formam
páginas), use a `ScrollRow`; para logos que andam sozinhos, o `Marquee`.
`slidesPerView`, `step`, `gap`, `align`, `loop`, `autoplay`, `arrows` e
`indicators` aceitam padrão pelo `KitDefaults` (chave `Carousel`).

```tsx
import { Carousel } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | Os slides: cada filho direto é um slide. |
| `label` | `string` | — | Nome acessível do carrossel ("Destaques da semana"). O leitor de tela o anuncia com o papel ("carrossel"). Com mais de um carrossel na tela, dê um nome a cada um. |
| `value` | `number` | — | O primeiro slide à vista, a partir de 0 (controlado). |
| `defaultValue` | `number` | `0` | O primeiro slide à vista no início (não controlado). Padrão: `0`. |
| `slidesPerView` (aceita breakpoint) | `Responsive<number>` | `1` | Quantos slides aparecem por vez. Por breakpoint (`{ base: 1, sm: 2, lg: 3 }`). Com fração (`1.15`), o próximo slide espia na ponta e convida ao gesto. Padrão: `1`. |
| `step` | `CarouselStep` | `"page"` | Quanto cada seta (e a troca automática) anda: `page` leva à próxima página de slides inteiros; `slide`, um slide por vez. Padrão: `"page"`. |
| `gap` (aceita breakpoint) | `Responsive<SpaceToken>` | `"md"` | Espaço entre os slides, da escala. Por breakpoint. Padrão: `"md"`. |
| `align` | `CarouselAlign` | `"start"` | Onde o slide para: `start` alinha ao início; `center`, ao meio (com `slidesPerView` em fração, os vizinhos espiam dos dois lados). Padrão: `"start"`. |
| `loop` | `boolean` | `false` | Na última página, a seta de avançar volta à primeira (e a de voltar, na primeira, vai à última). Sem ele, a seta da ponta fica desabilitada. Padrão: `false`. |
| `autoplay` | `boolean \| number` | `false` | Troca de página sozinho: `true` a cada 5 s, ou o intervalo em ms. No fim, volta ao começo. Para enquanto o mouse ou o foco estão em cima, fora da tela e durante o arraste; um botão de pausar aparece ao lado dos indicadores. No movimento reduzido não começa sozinho: fica pausado até a pessoa retomar. Padrão: `false`. |
| `arrows` (aceita breakpoint) | `Responsive<CarouselArrows>` | `{ mobile: "none" }` | As setas: `overlay` por cima das pontas dos slides, `below` na linha de baixo (ao lado dos indicadores, sem cobrir o conteúdo) ou `none`. Por breakpoint. Padrão: `{ mobile: "none" }` sobre `overlay` (no celular, o gesto e os indicadores bastam). |
| `indicators` | `CarouselIndicators` | `"dots"` | O que diz onde a pessoa está: `dots` (um ponto por página, clicável), `counter` ("2 / 5") ou `none`. Com mais de 8 páginas, os pontos viram o contador. Padrão: `"dots"`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<CarouselPart, CarouselClassState>` | — | Classes por parte (`carouselParts`). Cada parte aceita texto ou função do estado (`CarouselClassState`): `{ slide: ({ active }) => (active ? undefined : "opacity-60") }`. |
| `slotProps` | `SlotProps<CarouselSlotProps>` | — | Props das subpeças (`CarouselSlotProps`): `arrow` vai às duas setas e `playButton` ao botão de pausar (`variant`, `color`, `rounded`, `className`…). @example <Carousel slotProps={{ arrow: { variant: "flat", color: "primary" } }}>…</Carousel> |
| `slots` | `Slots<{ arrow: CarouselArrowSlot; indicators: CarouselIndicatorsSlot; }>` | — | Conteúdo trocável por parte, com `renderDefault` para embrulhar o do kit: `arrow` desenha cada seta (`CarouselArrowSlot`) e `indicators`, o grupo de pontos ou o contador (`CarouselIndicatorsSlot`). Aplique o `className` recebido para manter a posição. @example slots={{ indicators: ({ page, pageCount, className }) => <Progress className={className} value={page + 1} max={pageCount} /> }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(index: number) => void` | Chamado com o primeiro slide à vista quando ele muda (seta, ponto, gesto, troca automática). |

## Slots

- `slots.arrow`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<CarouselArrowSlot>`
- `slots.indicators`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<CarouselIndicatorsSlot>`

## Partes

- `className`
  - `data-playing`: A troca automática está ligada e não foi pausada pela pessoa.
  - `data-dragging`: Arraste com o mouse em andamento.
  - `data-single`: Todos os slides cabem à vista: sem setas, indicadores nem troca automática.
  - `data-scroll-start`: Há slides antes da página à vista.
  - `data-scroll-end`: Há slides depois da página à vista.
- `classNames.viewport`
- `classNames.list`
- `classNames.slide`
  - `data-active`: O slide está na página à vista.
- `classNames.arrow`
  - `data-side` (`"start" | "end"`): O lado da seta, no sentido da leitura.
- `classNames.indicators`
- `classNames.indicator`
  - `data-active`: O ponto da página à vista.
- `classNames.counter`
- `classNames.playButton`

Tipos do kit citados: [CarouselAlign](https://geminexus.github.io/Reactify/api/tipos/CarouselAlign.md), [CarouselArrowSlot](https://geminexus.github.io/Reactify/api/tipos/CarouselArrowSlot.md), [CarouselArrows](https://geminexus.github.io/Reactify/api/tipos/CarouselArrows.md), [CarouselClassState](https://geminexus.github.io/Reactify/api/tipos/CarouselClassState.md), [CarouselIndicators](https://geminexus.github.io/Reactify/api/tipos/CarouselIndicators.md), [CarouselIndicatorsSlot](https://geminexus.github.io/Reactify/api/tipos/CarouselIndicatorsSlot.md), [CarouselPart](https://geminexus.github.io/Reactify/api/tipos/CarouselPart.md), [CarouselSlotProps](https://geminexus.github.io/Reactify/api/tipos/CarouselSlotProps.md), [CarouselStep](https://geminexus.github.io/Reactify/api/tipos/CarouselStep.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [SpaceToken](https://geminexus.github.io/Reactify/api/tipos/SpaceToken.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Carousel.json](https://geminexus.github.io/Reactify/api/Carousel.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
