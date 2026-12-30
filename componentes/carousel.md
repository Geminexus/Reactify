# Carousel

Carrossel de slides com gesto, setas, pontos ou contador, laço, vários por vez e troca automática com pausa.

```tsx
import { Carousel } from "@geminexus/reactify";
```

## API

### Props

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

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(index: number) => void` | Chamado com o primeiro slide à vista quando ele muda (seta, ponto, gesto, troca automática). |

### Slots

- `slots.arrow`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<CarouselArrowSlot>`
- `slots.indicators`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<CarouselIndicatorsSlot>`

### Partes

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

## Anatomia

- `className`: Raiz
- `classNames.viewport`: Caixa que rola
- `classNames.list`: Linha de slides
- `classNames.slide`: Slide
- `classNames.arrow`: Seta
- `classNames.indicators`: Grupo de pontos
- `classNames.indicator`: Ponto
- `classNames.counter`: Contador (no lugar dos pontos)
- `classNames.playButton`: Pausar e retomar

## Guia

### Props

#### Um slide por vez

Cada filho direto é um slide, e todos saem da mesma altura. O gesto (dedo, trackpad ou arraste do mouse) troca de slide, as setas ficam por cima das pontas e os pontos dizem onde a pessoa está. `label` dá o nome que o leitor de tela anuncia. Abaixo do breakpoint de celular as setas somem: o gesto e os pontos bastam.

```tsx title="fotos.tsx"
import { Carousel, Image } from "@geminexus/reactify";

import { backpackPhotos } from "./slides";

function ProductPhotos() {
  return (
    <div className="mx-auto w-full max-w-xl">
      {/* Cada filho é um slide; o nome diz ao leitor de tela o que o carrossel mostra. */}
      <Carousel label="Fotos da mochila de lona">
        {backpackPhotos.map((photo) => (
          <Image key={photo.id} src={photo.src} alt={photo.alt} aspect="video" rounded="xl" />
        ))}
      </Carousel>
    </div>
  );
}
```

```ts title="slides.ts"
// Ilustrações em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto.
const picture = (background: string, shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540"><rect width="960" height="540" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Photo {
  id: string;
  src: string;
  alt: string;
}

/** As fotos da mochila, na ordem da galeria. */
export const backpackPhotos: Photo[] = [
  {
    id: "frente",
    alt: "Mochila de lona verde, vista de frente",
    src: picture(
      "#DCE7F3",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#4F7F52"/><rect x="400" y="260" width="160" height="110" rx="16" fill="#3F6842"/><path d="M420 110V84a60 60 0 0 1 120 0v26" fill="none" stroke="#3F6842" stroke-width="18"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C5D4E4"/>',
    ),
  },
  {
    id: "lado",
    alt: "Mochila de lado, com o bolso da garrafa",
    src: picture(
      "#EFE3D3",
      '<rect x="400" y="110" width="160" height="320" rx="44" fill="#4F7F52"/><rect x="540" y="280" width="52" height="120" rx="14" fill="#3F6842"/><rect x="552" y="230" width="28" height="80" rx="10" fill="#3D6FA8"/><ellipse cx="480" cy="456" rx="140" ry="16" fill="#D9CBB6"/>',
    ),
  },
  {
    id: "aberta",
    alt: "Mochila aberta, com um notebook no compartimento",
    src: picture(
      "#E8DFD3",
      '<path d="M340 200h280l-24 230H364z" fill="#4F7F52"/><rect x="390" y="130" width="180" height="130" rx="10" fill="#2F3B4A"/><rect x="402" y="142" width="156" height="100" rx="4" fill="#9FB8D3"/><path d="M340 200c40-40 240-40 280 0" fill="none" stroke="#3F6842" stroke-width="16"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#CBBFAE"/>',
    ),
  },
  {
    id: "costas",
    alt: "Costas da mochila, com as alças acolchoadas",
    src: picture(
      "#DDEBDD",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#3F6842"/><path d="M410 130c-30 90-30 200 0 290M550 130c30 90 30 200 0 290" fill="none" stroke="#6E9A70" stroke-width="30" stroke-linecap="round"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C3D6C3"/>',
    ),
  },
];

/** Os destaques da vitrine: a foto, o título e a chamada de cada um. */
export const highlights = [
  {
    id: "outono",
    title: "Coleção de outono",
    text: "32 produtos novos em lona e couro.",
    src: picture(
      "#F3E3D0",
      '<circle cx="760" cy="150" r="90" fill="#F1C7A8"/><path d="M0 420l220-170 190 130 160-100 390 230v30H0z" fill="#B0603F"/><path d="M0 480l300-120 260 90 400-50v140H0z" fill="#8F4B30"/>',
    ),
  },
  {
    id: "frete",
    title: "Frete grátis acima de R$ 199",
    text: "Vale para todo o Sul e o Sudeste até domingo.",
    src: picture(
      "#DCE7F3",
      '<rect x="250" y="220" width="300" height="170" rx="14" fill="#3D6FA8"/><path d="M550 270h110l70 70v50H550z" fill="#2F5887"/><circle cx="350" cy="400" r="40" fill="#1F2A37"/><circle cx="650" cy="400" r="40" fill="#1F2A37"/><path d="M60 250h130M100 300h110M40 350h140" stroke="#9FB8D3" stroke-width="14" stroke-linecap="round"/>',
    ),
  },
  {
    id: "oficina",
    title: "Oficina de reparos",
    text: "Zíper, alça e costura consertados em até 5 dias.",
    src: picture(
      "#DDEBDD",
      '<path d="M300 400L560 140" stroke="#3F6842" stroke-width="34" stroke-linecap="round"/><circle cx="590" cy="110" r="60" fill="none" stroke="#3F6842" stroke-width="30"/><path d="M620 400L380 160" stroke="#4F7F52" stroke-width="26" stroke-linecap="round"/><rect x="330" y="110" width="80" height="60" rx="10" fill="#4F7F52" transform="rotate(-45 370 140)"/>',
    ),
  },
];

/** Os mais vendidos da semana, com o preço em reais. */
export const bestSellers = [
  { id: "caneca", name: "Caneca de cerâmica 350 ml", category: "Cozinha", price: 49.9, stock: 84 },
  { id: "mochila", name: "Mochila de lona", category: "Bolsas", price: 289, stock: 12 },
  { id: "luminaria", name: "Luminária de mesa articulada", category: "Casa", price: 159, stock: 0 },
  { id: "vaso", name: "Vaso de barro", category: "Jardim", price: 79.9, stock: 31 },
  { id: "caderno", name: "Caderno pontilhado A5", category: "Papelaria", price: 42, stock: 140 },
  { id: "garrafa", name: "Garrafa térmica 500 ml", category: "Cozinha", price: 119, stock: 9 },
  { id: "manta", name: "Manta de algodão", category: "Casa", price: 199, stock: 22 },
];

export type BestSeller = (typeof bestSellers)[number];
```

#### Vários por vez, por breakpoint

`slidesPerView` diz quantos slides aparecem, por breakpoint; com fração (`1.15`), a ponta do próximo espia e convida ao gesto. Cada seta anda uma página inteira (`step`, padrão `"page"`; com `"slide"`, um por vez), e a última página para no último slide, sem buraco. `arrows="below"` põe as setas na linha de baixo, sem cobrir o cartão; `gap` é o espaço entre os slides (padrão `"md"`).

```tsx title="mais-vendidos.tsx"
import { Carousel } from "@geminexus/reactify";

import ProductCard from "./product-card";
import { bestSellers } from "./slides";

function BestSellers() {
  return (
    <section className="flex flex-col gap-4" aria-labelledby="mais-vendidos">
      <h3 id="mais-vendidos" className="text-heading">
        Mais vendidos da semana
      </h3>
      <Carousel
        aria-labelledby="mais-vendidos"
        // No celular, um cartão e a ponta do próximo; depois, dois e três por vez.
        slidesPerView={{ base: 1.15, sm: 2, lg: 3 }}
        // As setas na linha de baixo não cobrem o cartão.
        arrows="below"
      >
        {bestSellers.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </Carousel>
    </section>
  );
}
```

```tsx title="product-card.tsx"
import { Button, Card, Chip, useFormat } from "@geminexus/reactify";

import type { BestSeller } from "./slides";

/** O cartão de um produto: a categoria, o nome, o estoque e o preço ao lado da ação. */
export default function ProductCard({ product }: { product: BestSeller }) {
  const { formatNumber, formatCount } = useFormat();
  const soldOut = product.stock === 0;
  return (
    <Card
      title={product.name}
      subtitle={soldOut ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
      // O rodapé desce até a base: o preço alinha entre os slides.
      classNames={{ actions: "mt-auto" }}
      actions={
        <>
          <span className="me-auto text-title tabular-nums">
            {formatNumber("currency", product.price)}
          </span>
          <Button
            variant={soldOut ? "outlined" : "flat"}
            color={soldOut ? "neutral" : "primary"}
            size="sm"
          >
            {soldOut ? "Avise-me" : "Adicionar"}
          </Button>
        </>
      }
    >
      <Chip variant="tonal" density="compact" className="self-start">
        {product.category}
      </Chip>
    </Card>
  );
}
```

```ts title="slides.ts"
// Ilustrações em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto.
const picture = (background: string, shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540"><rect width="960" height="540" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Photo {
  id: string;
  src: string;
  alt: string;
}

/** As fotos da mochila, na ordem da galeria. */
export const backpackPhotos: Photo[] = [
  {
    id: "frente",
    alt: "Mochila de lona verde, vista de frente",
    src: picture(
      "#DCE7F3",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#4F7F52"/><rect x="400" y="260" width="160" height="110" rx="16" fill="#3F6842"/><path d="M420 110V84a60 60 0 0 1 120 0v26" fill="none" stroke="#3F6842" stroke-width="18"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C5D4E4"/>',
    ),
  },
  {
    id: "lado",
    alt: "Mochila de lado, com o bolso da garrafa",
    src: picture(
      "#EFE3D3",
      '<rect x="400" y="110" width="160" height="320" rx="44" fill="#4F7F52"/><rect x="540" y="280" width="52" height="120" rx="14" fill="#3F6842"/><rect x="552" y="230" width="28" height="80" rx="10" fill="#3D6FA8"/><ellipse cx="480" cy="456" rx="140" ry="16" fill="#D9CBB6"/>',
    ),
  },
  {
    id: "aberta",
    alt: "Mochila aberta, com um notebook no compartimento",
    src: picture(
      "#E8DFD3",
      '<path d="M340 200h280l-24 230H364z" fill="#4F7F52"/><rect x="390" y="130" width="180" height="130" rx="10" fill="#2F3B4A"/><rect x="402" y="142" width="156" height="100" rx="4" fill="#9FB8D3"/><path d="M340 200c40-40 240-40 280 0" fill="none" stroke="#3F6842" stroke-width="16"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#CBBFAE"/>',
    ),
  },
  {
    id: "costas",
    alt: "Costas da mochila, com as alças acolchoadas",
    src: picture(
      "#DDEBDD",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#3F6842"/><path d="M410 130c-30 90-30 200 0 290M550 130c30 90 30 200 0 290" fill="none" stroke="#6E9A70" stroke-width="30" stroke-linecap="round"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C3D6C3"/>',
    ),
  },
];

/** Os destaques da vitrine: a foto, o título e a chamada de cada um. */
export const highlights = [
  {
    id: "outono",
    title: "Coleção de outono",
    text: "32 produtos novos em lona e couro.",
    src: picture(
      "#F3E3D0",
      '<circle cx="760" cy="150" r="90" fill="#F1C7A8"/><path d="M0 420l220-170 190 130 160-100 390 230v30H0z" fill="#B0603F"/><path d="M0 480l300-120 260 90 400-50v140H0z" fill="#8F4B30"/>',
    ),
  },
  {
    id: "frete",
    title: "Frete grátis acima de R$ 199",
    text: "Vale para todo o Sul e o Sudeste até domingo.",
    src: picture(
      "#DCE7F3",
      '<rect x="250" y="220" width="300" height="170" rx="14" fill="#3D6FA8"/><path d="M550 270h110l70 70v50H550z" fill="#2F5887"/><circle cx="350" cy="400" r="40" fill="#1F2A37"/><circle cx="650" cy="400" r="40" fill="#1F2A37"/><path d="M60 250h130M100 300h110M40 350h140" stroke="#9FB8D3" stroke-width="14" stroke-linecap="round"/>',
    ),
  },
  {
    id: "oficina",
    title: "Oficina de reparos",
    text: "Zíper, alça e costura consertados em até 5 dias.",
    src: picture(
      "#DDEBDD",
      '<path d="M300 400L560 140" stroke="#3F6842" stroke-width="34" stroke-linecap="round"/><circle cx="590" cy="110" r="60" fill="none" stroke="#3F6842" stroke-width="30"/><path d="M620 400L380 160" stroke="#4F7F52" stroke-width="26" stroke-linecap="round"/><rect x="330" y="110" width="80" height="60" rx="10" fill="#4F7F52" transform="rotate(-45 370 140)"/>',
    ),
  },
];

/** Os mais vendidos da semana, com o preço em reais. */
export const bestSellers = [
  { id: "caneca", name: "Caneca de cerâmica 350 ml", category: "Cozinha", price: 49.9, stock: 84 },
  { id: "mochila", name: "Mochila de lona", category: "Bolsas", price: 289, stock: 12 },
  { id: "luminaria", name: "Luminária de mesa articulada", category: "Casa", price: 159, stock: 0 },
  { id: "vaso", name: "Vaso de barro", category: "Jardim", price: 79.9, stock: 31 },
  { id: "caderno", name: "Caderno pontilhado A5", category: "Papelaria", price: 42, stock: 140 },
  { id: "garrafa", name: "Garrafa térmica 500 ml", category: "Cozinha", price: 119, stock: 9 },
  { id: "manta", name: "Manta de algodão", category: "Casa", price: 199, stock: 22 },
];

export type BestSeller = (typeof bestSellers)[number];
```

#### Contador e laço

`indicators` é `"dots"`, `"counter"`, `"none"`. O contador serve a galerias longas; os pontos viram contador sozinhos acima de 8 páginas. Com `loop`, a seta de avançar na última página volta à primeira; sem ele, a seta da ponta fica desabilitada.

```tsx title="contador.tsx"
import { Carousel, Image } from "@geminexus/reactify";

import { backpackPhotos } from "./slides";

function PhotoCounter() {
  return (
    <div className="mx-auto w-full max-w-md">
      {/* O contador no lugar dos pontos, e as setas ao lado dele. */}
      <Carousel label="Fotos da mochila de lona" indicators="counter" arrows="below" loop>
        {backpackPhotos.map((photo) => (
          <Image key={photo.id} src={photo.src} alt={photo.alt} aspect="photo" rounded="xl" />
        ))}
      </Carousel>
    </div>
  );
}
```

```ts title="slides.ts"
// Ilustrações em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto.
const picture = (background: string, shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540"><rect width="960" height="540" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Photo {
  id: string;
  src: string;
  alt: string;
}

/** As fotos da mochila, na ordem da galeria. */
export const backpackPhotos: Photo[] = [
  {
    id: "frente",
    alt: "Mochila de lona verde, vista de frente",
    src: picture(
      "#DCE7F3",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#4F7F52"/><rect x="400" y="260" width="160" height="110" rx="16" fill="#3F6842"/><path d="M420 110V84a60 60 0 0 1 120 0v26" fill="none" stroke="#3F6842" stroke-width="18"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C5D4E4"/>',
    ),
  },
  {
    id: "lado",
    alt: "Mochila de lado, com o bolso da garrafa",
    src: picture(
      "#EFE3D3",
      '<rect x="400" y="110" width="160" height="320" rx="44" fill="#4F7F52"/><rect x="540" y="280" width="52" height="120" rx="14" fill="#3F6842"/><rect x="552" y="230" width="28" height="80" rx="10" fill="#3D6FA8"/><ellipse cx="480" cy="456" rx="140" ry="16" fill="#D9CBB6"/>',
    ),
  },
  {
    id: "aberta",
    alt: "Mochila aberta, com um notebook no compartimento",
    src: picture(
      "#E8DFD3",
      '<path d="M340 200h280l-24 230H364z" fill="#4F7F52"/><rect x="390" y="130" width="180" height="130" rx="10" fill="#2F3B4A"/><rect x="402" y="142" width="156" height="100" rx="4" fill="#9FB8D3"/><path d="M340 200c40-40 240-40 280 0" fill="none" stroke="#3F6842" stroke-width="16"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#CBBFAE"/>',
    ),
  },
  {
    id: "costas",
    alt: "Costas da mochila, com as alças acolchoadas",
    src: picture(
      "#DDEBDD",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#3F6842"/><path d="M410 130c-30 90-30 200 0 290M550 130c30 90 30 200 0 290" fill="none" stroke="#6E9A70" stroke-width="30" stroke-linecap="round"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C3D6C3"/>',
    ),
  },
];

/** Os destaques da vitrine: a foto, o título e a chamada de cada um. */
export const highlights = [
  {
    id: "outono",
    title: "Coleção de outono",
    text: "32 produtos novos em lona e couro.",
    src: picture(
      "#F3E3D0",
      '<circle cx="760" cy="150" r="90" fill="#F1C7A8"/><path d="M0 420l220-170 190 130 160-100 390 230v30H0z" fill="#B0603F"/><path d="M0 480l300-120 260 90 400-50v140H0z" fill="#8F4B30"/>',
    ),
  },
  {
    id: "frete",
    title: "Frete grátis acima de R$ 199",
    text: "Vale para todo o Sul e o Sudeste até domingo.",
    src: picture(
      "#DCE7F3",
      '<rect x="250" y="220" width="300" height="170" rx="14" fill="#3D6FA8"/><path d="M550 270h110l70 70v50H550z" fill="#2F5887"/><circle cx="350" cy="400" r="40" fill="#1F2A37"/><circle cx="650" cy="400" r="40" fill="#1F2A37"/><path d="M60 250h130M100 300h110M40 350h140" stroke="#9FB8D3" stroke-width="14" stroke-linecap="round"/>',
    ),
  },
  {
    id: "oficina",
    title: "Oficina de reparos",
    text: "Zíper, alça e costura consertados em até 5 dias.",
    src: picture(
      "#DDEBDD",
      '<path d="M300 400L560 140" stroke="#3F6842" stroke-width="34" stroke-linecap="round"/><circle cx="590" cy="110" r="60" fill="none" stroke="#3F6842" stroke-width="30"/><path d="M620 400L380 160" stroke="#4F7F52" stroke-width="26" stroke-linecap="round"/><rect x="330" y="110" width="80" height="60" rx="10" fill="#4F7F52" transform="rotate(-45 370 140)"/>',
    ),
  },
];

/** Os mais vendidos da semana, com o preço em reais. */
export const bestSellers = [
  { id: "caneca", name: "Caneca de cerâmica 350 ml", category: "Cozinha", price: 49.9, stock: 84 },
  { id: "mochila", name: "Mochila de lona", category: "Bolsas", price: 289, stock: 12 },
  { id: "luminaria", name: "Luminária de mesa articulada", category: "Casa", price: 159, stock: 0 },
  { id: "vaso", name: "Vaso de barro", category: "Jardim", price: 79.9, stock: 31 },
  { id: "caderno", name: "Caderno pontilhado A5", category: "Papelaria", price: 42, stock: 140 },
  { id: "garrafa", name: "Garrafa térmica 500 ml", category: "Cozinha", price: 119, stock: 9 },
  { id: "manta", name: "Manta de algodão", category: "Casa", price: 199, stock: 22 },
];

export type BestSeller = (typeof bestSellers)[number];
```

#### Troca automática

`autoplay` troca de página sozinho: `true` a cada 5 s, ou o intervalo em ms. O ponto ativo enche no tempo do intervalo. A troca para enquanto o mouse ou o foco do teclado estão em cima, fora da tela e durante o arraste, e um botão de pausar aparece ao lado dos pontos. No movimento reduzido ela não começa sozinha.

```tsx title="depoimentos.tsx"
import { Carousel, Testimonial } from "@geminexus/reactify";

const testimonials = [
  {
    quote:
      "Fechamos o mês dois dias antes. A conciliação das faturas, que tomava uma tarde, agora é um clique.",
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
    rating: 5,
  },
  {
    quote: "O aviso de estoque acabou com a venda de produto que não tínhamos na prateleira.",
    name: "Otávio Lima",
    role: "Dono, Casa das Ferragens",
    rating: 5,
  },
  {
    quote: "Treinei a equipe nova em uma manhã. Cada pedido mostra o próximo passo.",
    name: "Helena Prado",
    role: "Gerente de operações, Empório Serra Azul",
    rating: 4.5,
  },
];

function TestimonialCarousel() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Troca a cada 6 s; para com o mouse ou o foco em cima e pelo botão de pausa. */}
      <Carousel label="Depoimentos de clientes" autoplay={6000} loop arrows="none">
        {testimonials.map((testimonial) => (
          <Testimonial key={testimonial.name} {...testimonial} variant="tonal" size="lg" />
        ))}
      </Carousel>
    </div>
  );
}
```

#### Slide no centro

`align="center"` para o slide no meio; com `slidesPerView` em fração, os vizinhos espiam dos dois lados, e o primeiro e o último slide também param no meio (sobra espaço na ponta). `classNames.slide` aceita função do estado: aqui, o slide fora da vista fica um pouco menor.

```tsx title="vitrine.tsx"
import { Button, Carousel } from "@geminexus/reactify";

import { highlights } from "./slides";

function StoreHighlights() {
  return (
    <Carousel
      label="Destaques da loja"
      // O slide do meio fica no centro e os vizinhos espiam dos dois lados.
      align="center"
      slidesPerView={{ base: 1.1, md: 1.35 }}
      gap={{ base: "sm", md: "md" }}
      loop
      // Os vizinhos ficam um pouco menores: o olho vai para o slide à vista,
      // e o texto deles segue legível.
      classNames={{
        slide: ({ active }) =>
          active
            ? "transition-transform duration-(--duration-base)"
            : "scale-95 transition-transform duration-(--duration-base)",
      }}
    >
      {highlights.map((highlight) => (
        <article
          key={highlight.id}
          className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
        >
          <img src={highlight.src} alt="" className="aspect-video w-full object-cover" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
            <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
              <h3 className="text-title">{highlight.title}</h3>
              <p className="text-body text-muted-foreground">{highlight.text}</p>
            </div>
            <Button variant="outlined" color="neutral" href={`#${highlight.id}`}>
              Ver detalhes
            </Button>
          </div>
        </article>
      ))}
    </Carousel>
  );
}
```

```ts title="slides.ts"
// Ilustrações em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto.
const picture = (background: string, shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540"><rect width="960" height="540" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Photo {
  id: string;
  src: string;
  alt: string;
}

/** As fotos da mochila, na ordem da galeria. */
export const backpackPhotos: Photo[] = [
  {
    id: "frente",
    alt: "Mochila de lona verde, vista de frente",
    src: picture(
      "#DCE7F3",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#4F7F52"/><rect x="400" y="260" width="160" height="110" rx="16" fill="#3F6842"/><path d="M420 110V84a60 60 0 0 1 120 0v26" fill="none" stroke="#3F6842" stroke-width="18"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C5D4E4"/>',
    ),
  },
  {
    id: "lado",
    alt: "Mochila de lado, com o bolso da garrafa",
    src: picture(
      "#EFE3D3",
      '<rect x="400" y="110" width="160" height="320" rx="44" fill="#4F7F52"/><rect x="540" y="280" width="52" height="120" rx="14" fill="#3F6842"/><rect x="552" y="230" width="28" height="80" rx="10" fill="#3D6FA8"/><ellipse cx="480" cy="456" rx="140" ry="16" fill="#D9CBB6"/>',
    ),
  },
  {
    id: "aberta",
    alt: "Mochila aberta, com um notebook no compartimento",
    src: picture(
      "#E8DFD3",
      '<path d="M340 200h280l-24 230H364z" fill="#4F7F52"/><rect x="390" y="130" width="180" height="130" rx="10" fill="#2F3B4A"/><rect x="402" y="142" width="156" height="100" rx="4" fill="#9FB8D3"/><path d="M340 200c40-40 240-40 280 0" fill="none" stroke="#3F6842" stroke-width="16"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#CBBFAE"/>',
    ),
  },
  {
    id: "costas",
    alt: "Costas da mochila, com as alças acolchoadas",
    src: picture(
      "#DDEBDD",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#3F6842"/><path d="M410 130c-30 90-30 200 0 290M550 130c30 90 30 200 0 290" fill="none" stroke="#6E9A70" stroke-width="30" stroke-linecap="round"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C3D6C3"/>',
    ),
  },
];

/** Os destaques da vitrine: a foto, o título e a chamada de cada um. */
export const highlights = [
  {
    id: "outono",
    title: "Coleção de outono",
    text: "32 produtos novos em lona e couro.",
    src: picture(
      "#F3E3D0",
      '<circle cx="760" cy="150" r="90" fill="#F1C7A8"/><path d="M0 420l220-170 190 130 160-100 390 230v30H0z" fill="#B0603F"/><path d="M0 480l300-120 260 90 400-50v140H0z" fill="#8F4B30"/>',
    ),
  },
  {
    id: "frete",
    title: "Frete grátis acima de R$ 199",
    text: "Vale para todo o Sul e o Sudeste até domingo.",
    src: picture(
      "#DCE7F3",
      '<rect x="250" y="220" width="300" height="170" rx="14" fill="#3D6FA8"/><path d="M550 270h110l70 70v50H550z" fill="#2F5887"/><circle cx="350" cy="400" r="40" fill="#1F2A37"/><circle cx="650" cy="400" r="40" fill="#1F2A37"/><path d="M60 250h130M100 300h110M40 350h140" stroke="#9FB8D3" stroke-width="14" stroke-linecap="round"/>',
    ),
  },
  {
    id: "oficina",
    title: "Oficina de reparos",
    text: "Zíper, alça e costura consertados em até 5 dias.",
    src: picture(
      "#DDEBDD",
      '<path d="M300 400L560 140" stroke="#3F6842" stroke-width="34" stroke-linecap="round"/><circle cx="590" cy="110" r="60" fill="none" stroke="#3F6842" stroke-width="30"/><path d="M620 400L380 160" stroke="#4F7F52" stroke-width="26" stroke-linecap="round"/><rect x="330" y="110" width="80" height="60" rx="10" fill="#4F7F52" transform="rotate(-45 370 140)"/>',
    ),
  },
];

/** Os mais vendidos da semana, com o preço em reais. */
export const bestSellers = [
  { id: "caneca", name: "Caneca de cerâmica 350 ml", category: "Cozinha", price: 49.9, stock: 84 },
  { id: "mochila", name: "Mochila de lona", category: "Bolsas", price: 289, stock: 12 },
  { id: "luminaria", name: "Luminária de mesa articulada", category: "Casa", price: 159, stock: 0 },
  { id: "vaso", name: "Vaso de barro", category: "Jardim", price: 79.9, stock: 31 },
  { id: "caderno", name: "Caderno pontilhado A5", category: "Papelaria", price: 42, stock: 140 },
  { id: "garrafa", name: "Garrafa térmica 500 ml", category: "Cozinha", price: 119, stock: 9 },
  { id: "manta", name: "Manta de algodão", category: "Casa", price: 199, stock: 22 },
];

export type BestSeller = (typeof bestSellers)[number];
```

### Exemplos

#### Miniaturas (controlado)

`value` e `onValueChange` deixam o slide à vista com o app: as miniaturas o trocam e acompanham o gesto. O índice é o do primeiro slide à vista, a partir de 0.

```tsx title="miniaturas.tsx"
import { useState } from "react";

import { Carousel, Image } from "@geminexus/reactify";

import { backpackPhotos } from "./slides";

function PhotoThumbnails() {
  // O slide à vista é do app: as miniaturas o trocam e seguem o gesto.
  const [index, setIndex] = useState(0);
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
      <Carousel
        label="Fotos da mochila de lona"
        value={index}
        onValueChange={setIndex}
        indicators="none"
      >
        {backpackPhotos.map((photo) => (
          <Image key={photo.id} src={photo.src} alt={photo.alt} aspect="video" rounded="xl" />
        ))}
      </Carousel>
      <div role="group" aria-label="Escolher foto" className="flex gap-2">
        {backpackPhotos.map((photo, position) => (
          <button
            key={photo.id}
            type="button"
            aria-label={`Foto ${position + 1}: ${photo.alt}`}
            aria-current={position === index ? "true" : undefined}
            onClick={() => setIndex(position)}
            className="w-20 cursor-pointer rounded-lg opacity-60 outline-none transition-opacity duration-(--duration-fast) hover:opacity-100 focus-visible:focus-outline aria-[current]:opacity-100 aria-[current]:ring-2 aria-[current]:ring-primary"
          >
            <Image src={photo.src} alt="" aspect="video" rounded="lg" />
          </button>
        ))}
      </div>
    </div>
  );
}
```

```ts title="slides.ts"
// Ilustrações em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto.
const picture = (background: string, shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540"><rect width="960" height="540" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Photo {
  id: string;
  src: string;
  alt: string;
}

/** As fotos da mochila, na ordem da galeria. */
export const backpackPhotos: Photo[] = [
  {
    id: "frente",
    alt: "Mochila de lona verde, vista de frente",
    src: picture(
      "#DCE7F3",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#4F7F52"/><rect x="400" y="260" width="160" height="110" rx="16" fill="#3F6842"/><path d="M420 110V84a60 60 0 0 1 120 0v26" fill="none" stroke="#3F6842" stroke-width="18"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C5D4E4"/>',
    ),
  },
  {
    id: "lado",
    alt: "Mochila de lado, com o bolso da garrafa",
    src: picture(
      "#EFE3D3",
      '<rect x="400" y="110" width="160" height="320" rx="44" fill="#4F7F52"/><rect x="540" y="280" width="52" height="120" rx="14" fill="#3F6842"/><rect x="552" y="230" width="28" height="80" rx="10" fill="#3D6FA8"/><ellipse cx="480" cy="456" rx="140" ry="16" fill="#D9CBB6"/>',
    ),
  },
  {
    id: "aberta",
    alt: "Mochila aberta, com um notebook no compartimento",
    src: picture(
      "#E8DFD3",
      '<path d="M340 200h280l-24 230H364z" fill="#4F7F52"/><rect x="390" y="130" width="180" height="130" rx="10" fill="#2F3B4A"/><rect x="402" y="142" width="156" height="100" rx="4" fill="#9FB8D3"/><path d="M340 200c40-40 240-40 280 0" fill="none" stroke="#3F6842" stroke-width="16"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#CBBFAE"/>',
    ),
  },
  {
    id: "costas",
    alt: "Costas da mochila, com as alças acolchoadas",
    src: picture(
      "#DDEBDD",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#3F6842"/><path d="M410 130c-30 90-30 200 0 290M550 130c30 90 30 200 0 290" fill="none" stroke="#6E9A70" stroke-width="30" stroke-linecap="round"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C3D6C3"/>',
    ),
  },
];

/** Os destaques da vitrine: a foto, o título e a chamada de cada um. */
export const highlights = [
  {
    id: "outono",
    title: "Coleção de outono",
    text: "32 produtos novos em lona e couro.",
    src: picture(
      "#F3E3D0",
      '<circle cx="760" cy="150" r="90" fill="#F1C7A8"/><path d="M0 420l220-170 190 130 160-100 390 230v30H0z" fill="#B0603F"/><path d="M0 480l300-120 260 90 400-50v140H0z" fill="#8F4B30"/>',
    ),
  },
  {
    id: "frete",
    title: "Frete grátis acima de R$ 199",
    text: "Vale para todo o Sul e o Sudeste até domingo.",
    src: picture(
      "#DCE7F3",
      '<rect x="250" y="220" width="300" height="170" rx="14" fill="#3D6FA8"/><path d="M550 270h110l70 70v50H550z" fill="#2F5887"/><circle cx="350" cy="400" r="40" fill="#1F2A37"/><circle cx="650" cy="400" r="40" fill="#1F2A37"/><path d="M60 250h130M100 300h110M40 350h140" stroke="#9FB8D3" stroke-width="14" stroke-linecap="round"/>',
    ),
  },
  {
    id: "oficina",
    title: "Oficina de reparos",
    text: "Zíper, alça e costura consertados em até 5 dias.",
    src: picture(
      "#DDEBDD",
      '<path d="M300 400L560 140" stroke="#3F6842" stroke-width="34" stroke-linecap="round"/><circle cx="590" cy="110" r="60" fill="none" stroke="#3F6842" stroke-width="30"/><path d="M620 400L380 160" stroke="#4F7F52" stroke-width="26" stroke-linecap="round"/><rect x="330" y="110" width="80" height="60" rx="10" fill="#4F7F52" transform="rotate(-45 370 140)"/>',
    ),
  },
];

/** Os mais vendidos da semana, com o preço em reais. */
export const bestSellers = [
  { id: "caneca", name: "Caneca de cerâmica 350 ml", category: "Cozinha", price: 49.9, stock: 84 },
  { id: "mochila", name: "Mochila de lona", category: "Bolsas", price: 289, stock: 12 },
  { id: "luminaria", name: "Luminária de mesa articulada", category: "Casa", price: 159, stock: 0 },
  { id: "vaso", name: "Vaso de barro", category: "Jardim", price: 79.9, stock: 31 },
  { id: "caderno", name: "Caderno pontilhado A5", category: "Papelaria", price: 42, stock: 140 },
  { id: "garrafa", name: "Garrafa térmica 500 ml", category: "Cozinha", price: 119, stock: 9 },
  { id: "manta", name: "Manta de algodão", category: "Casa", price: 199, stock: 22 },
];

export type BestSeller = (typeof bestSellers)[number];
```

#### O slide comanda o carrossel

`useCarousel()` dá ao conteúdo de um slide o `next`, o `previous`, o `goTo` e o estado (`canNext`, `page`, `pageCount`), sem estado no app: aqui, os botões de cada etapa das boas-vindas.

```tsx title="boas-vindas.tsx"
import { BellRingIcon, PackageCheckIcon, StoreIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button, Carousel, useCarousel } from "@geminexus/reactify";

const steps = [
  {
    icon: <StoreIcon aria-hidden />,
    title: "Cadastre a sua loja",
    text: "Nome, endereço e horário de atendimento. Leva dois minutos.",
  },
  {
    icon: <PackageCheckIcon aria-hidden />,
    title: "Importe os produtos",
    text: "Suba a planilha do estoque ou cadastre um a um.",
  },
  {
    icon: <BellRingIcon aria-hidden />,
    title: "Receba os pedidos",
    text: "Cada pedido novo chega com um aviso e o próximo passo.",
  },
];

// O conteúdo do slide comanda o carrossel: sem estado no app.
function Step({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  const { next, previous, canNext, canPrevious } = useCarousel();
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary [&_svg]:size-6">
        {icon}
      </span>
      <div className="flex flex-col gap-1">
        <h3 className="text-title">{title}</h3>
        <p className="text-body text-muted-foreground">{text}</p>
      </div>
      <div className="mt-auto flex gap-2">
        {canPrevious && (
          <Button variant="text" color="neutral" onClick={previous}>
            Voltar
          </Button>
        )}
        {canNext ? (
          <Button variant="flat" onClick={next}>
            Continuar
          </Button>
        ) : (
          <Button variant="flat">Começar a vender</Button>
        )}
      </div>
    </div>
  );
}

function Welcome() {
  return (
    <div className="mx-auto w-full max-w-md">
      <Carousel label="Primeiros passos" arrows="none">
        {steps.map((step) => (
          <Step key={step.title} {...step} />
        ))}
      </Carousel>
    </div>
  );
}
```

## Acessibilidade

- A raiz é um grupo com o papel "carrossel" (`aria-roledescription`) e o nome dado em `label`; cada slide é um grupo "slide" com a posição ("2 de 5").
- As setas e os pontos são botões com nome. Os pontos formam uma parada de Tab só: as setas do teclado, Home e End andam entre eles, e o do slide à vista leva `aria-current`.
- A troca pedida pela pessoa (seta ou ponto) é anunciada ao leitor de tela ("Slide 2 de 5"); a automática não interrompe a leitura.
- A troca automática para com o mouse em cima, com o foco do teclado dentro do carrossel e pelo botão de pausar, que vem antes dos slides na ordem do Tab. No movimento reduzido (`prefers-reduced-motion`) ela começa pausada.
- Sem setas e sem pontos, o teclado não troca de slide: o kit avisa em dev. Deixe as setas em algum breakpoint ou use os pontos.
- A área de toque de cada ponto tem 44 px de altura no celular, mesmo com o ponto de 8 px.

## Quando usar e quando não usar

Use para mostrar um item por vez de um conjunto pequeno e do mesmo tipo: fotos de um produto, destaques da loja, depoimentos, etapas de boas-vindas.

- Para uma fileira livre de muitos itens (chips, capas, cartões que não formam páginas), use a **ScrollRow**.
- Para logos e selos que andam sozinhos, o **Marquee**.
- Conteúdo que a pessoa precisa comparar lado a lado vai numa **Grid**, não num carrossel: o que está no slide 4 quase ninguém vê.
- Troca automática só para conteúdo que pode ser perdido; nunca para o que a pessoa precisa ler ou clicar com calma.

## Veja também

- [ScrollRow](https://geminexus.github.io/Reactify/componentes/scroll-row.md)
- [Marquee](https://geminexus.github.io/Reactify/componentes/marquee.md)
- [Image](https://geminexus.github.io/Reactify/componentes/image.md)
- [Testimonial](https://geminexus.github.io/Reactify/componentes/testimonial.md)
