# Card

Superfície de quadro com mídia, título, conteúdo e ações, empilhados ou lado a lado (`layout`), com cada região trocável por `slots`. Vira link ou botão inteiro (`href`, `onClick`), seção da página com `headingLevel` e contêiner de breakpoint com `breakpointsOf`.

```tsx
import { Card } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `breakpointsOf` | `"screen" \| "container"` | — | De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint). Padrão: segue o escopo de fora (a tela, ou o painel, drawer ou diálogo em volta). `"container"` faz o cartão ser contêiner de breakpoint (a raiz ganha `@container`, e as variantes `@kit-md:` do conteúdo consultam a largura dele). Não é o padrão porque o `container-type: inline-size` tira a largura que vem do conteúdo: o cartão que tem a largura do que leva (item de `flex` sem largura, pai centralizado) viraria só o padding. Use quando a largura do cartão vem do pai (coluna da grade, painel, `w-full`). `"screen"` faz o conteúdo seguir a tela mesmo dentro de um contêiner. O `hide` do próprio cartão segue o escopo de fora. |
| `variant` | `CardVariant` | `"outlined"` | Superfície. `outlined` (padrão): folha com fio. `flat`: folha sem fio, sobre fundo que já a destaca. `tonal`: fundo de papel batido, sem fio; dentro dele, o tonal neutro (chip, avatar, selo) sobe um degrau (`--secondary-raised`, e o hover no `--accent-raised`) para não sumir no fundo. `solo`: fundo da superfície neutra (`muted`), sem fio; com `color`, a cor tinge só o texto. `plain`: sem superfície, sem fio e sem padding (seção solta na página). |
| `color` | `KitColor` | — | Cor da superfície: um tom do kit ou uma cor CSS livre, como no `Chip` e no `Avatar`. No `flat`, o fundo sólido na cor com o texto de contraste (preto ou branco); no `tonal`, o fundo tingido; no `outlined`, o fio e o texto na cor; no `plain`, só o texto. Com cor livre, o `tonal` e o `outlined` não pintam o texto (fica o do cartão, legível nos dois temas). No `flat` e no `tonal`, o texto de apoio segue o do cartão. Sem ela, as superfícies neutras do tema. O AA do `flat` e do `plain` com cor livre fica com quem a passa. @example <Card variant="flat" color="hsl(250 38% 24%)" title="Nº 1 da semana" /> |
| `align` | `CardAlign` | `"start"` | Alinhamento do conteúdo: `start` (padrão) ou `center` (cabeçalho em coluna, textos e ações centrados). Sai em `data-align`. |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`1` a `6`). Com ele, o `title` vai num heading (`h1`–`h6`) e a raiz vira `<section>` nomeada por ele (landmark `region`). Sem ele, a raiz é um `div` e o título, um `div`. Por isso as props nativas e o `ref` são os de `HTMLElement` (`ComponentProps<"section">`), que servem aos dois. |
| `headerActions` | `ReactNode` | — | Ações alinhadas ao título, no cabeçalho (por exemplo, uma `ActionBar`). |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Espaçamento interno (escala de bloco). Sem a prop nem padrão (`KitDefaults`), segue o `data-density` do ancestral (`default` sem nenhum). Não vale para `variant="plain"`, que não tem padding. Com ela, o bloco de dentro do cartão segue o cartão (`--density-block-padding`, que a `media` lê); linha e campo seguem o ancestral. Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `title` | `ReactNode` | — | Título do cartão. Para um título de seção, passe o próprio heading. |
| `subtitle` | `ReactNode` | — | Linha de apoio sob o título. |
| `actions` | `ReactNode` | — | Ações do cartão: no rodapé, alinhadas ao fim; no `horizontal`, numa coluna à direita, uma embaixo da outra, com a última (a principal, na ponta da linha) no topo. |
| `layout` (aceita breakpoint) | `Responsive<CardLayout>` | `"vertical"` | A forma: `vertical` (padrão: mídia no topo, cabeçalho, corpo e rodapé empilhados) ou `horizontal` (mídia à esquerda, com a altura do cartão; cabeçalho e corpo no centro; ações à direita, uma embaixo da outra, com a última no topo). Aceita valor por breakpoint (`{ base: "vertical", md: "horizontal" }`), resolvido por CSS no escopo do cartão: com `breakpointsOf="container"`, segue a largura do próprio cartão. O layout em vigor sai em `data-layout`. No `horizontal`, a largura da mídia vem de `--card-media-width` (padrão `min(35%, 14rem)`), que o app troca no `className` ou em `classNames.media`. O centro pede ao menos 14rem: sem largura para ele e as ações lado a lado, as ações descem para baixo do conteúdo, na largura dele. Num cartão que vive em colunas, prefira `breakpointsOf="container"` com o `layout` por breakpoint: a troca segue a largura do cartão, não a da tela. |
| `children` | `ReactNode` | — | Conteúdo do cartão, entre o cabeçalho e as ações, dentro da caixa `body` (coluna com `gap-4`; vazia, some). Classe de item da raiz (`flex-1`, `mt-auto`) não age no conteúdo: empurrar as ações para o pé vai em `classNames.actions` (`"mt-auto"`), e o espaço do conteúdo, em `classNames.body`. |
| `media` | `ReactNode` | — | Mídia de ponta a ponta, acima do cabeçalho (`<img>`, `<video>`, um quadro). O kit a leva até a borda em qualquer densidade e repete no topo o raio do quadro; o filho ocupa a largura (`w-full`), e a proporção fica com ele (`aspect-video object-cover`). No `plain`, a mídia fica arredondada, sem margem negativa. |
| `href` | `string` | — | Destino do cartão inteiro. O link fica no título (nome acessível é o título) e se estica sobre o cartão: o clique em qualquer ponto navega, e o `linkRenderer` do `KitProvider` desenha o link. As `actions` e o `headerActions` ficam acima dele e não navegam. Controle posto no conteúdo fica sob o link: leve-o às ações ou dê a ele `relative z-1`. Exige `title`. |
| `loading` | `boolean` | `false` | Carregando: barra indeterminada no topo do cartão (o `Progress` do kit, anunciada como `messages.loading`) e `aria-busy` na raiz. O conteúdo segue à mostra. |
| `prependIcon` | `ReactNode` | — | Ícone à frente do título, numa caixa tonal (`<TruckIcon aria-hidden />`, de qualquer biblioteca). O kit dimensiona o ícone por CSS. |
| `className` | `string` | — | Classes da raiz (sombra, margem, fio de separação). |
| `classNames` | `ClassNames<CardPart>` | — | Classes por parte (`cardParts`): `media`, `header`, `prependIcon`, `title`, `subtitle`, `headerActions`, `body`, `actions` e `loader`. Somam às do kit e às dos padrões; no conflito, vence a daqui. |
| `slotProps` | `SlotProps<CardSlotProps>` | — | Props da subpeça `progress` (`CardSlotProps`), somadas às do cartão: o tamanho, a cor e as classes da barra do `loading`. @example <Card loading title="Pedido" slotProps={{ progress: { color: "success" } }} /> |
| `slots` | `Slots<{ media: { media: ReactNode; }; header: { title: ReactNode; subtitle: ReactNode; }; title: { title: ReactNode; }; body: { children: ReactNode; }; actions: { actions: ReactNode; }; }>` | — | Conteúdo das partes, para usar o cartão como esqueleto e trocar uma região: `media`, `header` (o cabeçalho inteiro: ícone, textos e `headerActions`), `title` (o texto do título, dentro do link do cartão clicável), `body` (o conteúdo) e `actions` (o rodapé). Cada slot recebe a prop da parte (`{ title }`, `{ children }`…) e o padrão (`renderDefault`); o kit mantém a caixa da parte, com a posição no layout e as classes dela. O slot desenha a parte mesmo sem a prop; `null` a tira. |
| `defaults` | `KitDefaults` | — | Padrões para o conteúdo do cartão: o Card os aplica com um `KitDefaults` em volta dos filhos, por cima dos de fora. Vence o `defaults` da chave `Card` dos padrões (substitui, não soma). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onClick` | `() => void` | Ação do cartão inteiro na mesma tela (abrir o detalhe, escolher): o título vira um botão que se estica sobre o cartão, como o do `ListItem` (nome acessível é o título, o único elemento focável). As `actions` e o `headerActions` ficam acima dele. Exige `title`; com `href` junto, vale o `href` (aviso em dev). Por isso o `onClick` não chega à raiz: o clique nativo na raiz vai pelo `onClickCapture`. @example <Card title="Pedido 1042" subtitle="3 itens" onClick={() => abrir("1042")} /> |

### Slots

- `slots.media`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ media: ReactNode; }>`
- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; subtitle: ReactNode; }>`
- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; }>`
- `slots.body`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ children: ReactNode; }>`
- `slots.actions`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ actions: ReactNode; }>`

### Partes

- `className`
  - `data-variant` (`"outlined" | "flat" | "tonal" | "solo" | "plain"`): A superfície em vigor (`variant`).
  - `data-color`: Com `color`: o tom do kit ou a cor livre dada.
  - `data-align` (`"start" | "center"`): O alinhamento do conteúdo (`align`).
  - `data-loading`: Carregando (`loading`), com a barra no topo e `aria-busy`.
  - `data-layout` (`"vertical" | "horizontal"`): O layout em vigor: o `layout` resolvido pelo breakpoint (da tela ou do contêiner, como o desenho). No servidor e antes da medida, vale o da `base`.
- `classNames.media`
- `classNames.header`
- `classNames.prependIcon`
- `classNames.title`
- `classNames.subtitle`
- `classNames.headerActions`
- `classNames.body`
- `classNames.actions`
- `classNames.loader`

Tipos do kit citados: [CardAlign](https://geminexus.github.io/Reactify/api/tipos/CardAlign.md), [CardLayout](https://geminexus.github.io/Reactify/api/tipos/CardLayout.md), [CardPart](https://geminexus.github.io/Reactify/api/tipos/CardPart.md), [CardSlotProps](https://geminexus.github.io/Reactify/api/tipos/CardSlotProps.md), [CardVariant](https://geminexus.github.io/Reactify/api/tipos/CardVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDefaults](https://geminexus.github.io/Reactify/api/tipos/KitDefaults.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Anatomia

- `className`: Raiz
- `classNames.media`: Mídia de ponta a ponta
- `classNames.header`: Cabeçalho
- `classNames.prependIcon`: Ícone do título
- `classNames.title`: Título
- `classNames.subtitle`: Linha de apoio
- `classNames.headerActions`: Ações do cabeçalho
- `classNames.body`: Corpo (o conteúdo)
- `classNames.actions`: Rodapé com as ações
- `classNames.loader`: Barra do carregando (com `loading`)

## Guia

### Props

#### Só conteúdo

Toda prop do `Card` é opcional. Sem `title`, `subtitle`, `headerActions` nem `prependIcon`, o cabeçalho não aparece; sem `actions`, o rodapé também não. Fica a superfície em volta do `children`.

```tsx title="so-conteudo.tsx"
import { Card } from "@geminexus/reactify";

function ContentOnly() {
  return (
    // Sem título, subtítulo nem ações: o cartão é só a superfície em volta do conteúdo.
    <Card className="w-full max-w-96">
      <p className="m-0 text-ui text-foreground">
        O pedido #1093 sai do centro de distribuição amanhã, até as 10h.
      </p>
      <p className="m-0 text-meta text-muted-foreground">
        Avisamos o cliente por e-mail quando a entrega entrar em rota.
      </p>
    </Card>
  );
}
```

#### Variante

O padrão é `"outlined"`, a folha com fio; `flat` é a folha sem fio; `tonal`, o papel batido; `plain` tira superfície, fio e padding.

```tsx title="variantes.tsx"
import { Avatar, Card, Chip, type CardVariant } from "@geminexus/reactify";

const variants: { variant: CardVariant; use: string }[] = [
  { variant: "outlined", use: "Folha com fio: o padrão, sobre o fundo da página." },
  { variant: "flat", use: "Folha sem fio, sobre um fundo que já a destaca." },
  { variant: "tonal", use: "Papel batido, sem fio: um bloco de apoio." },
  { variant: "plain", use: "Sem superfície nem padding: a seção solta." },
];

function CardVariants() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
      {variants.map(({ variant, use }) => (
        <Card key={variant} variant={variant} title={variant} subtitle={use}>
          <p className="text-ui tabular-nums">1.248 canecas em estoque</p>
          {/* No tonal, o chip e o avatar tonais sobem um degrau e não somem. */}
          <div className="mt-3 flex items-center gap-2">
            <Avatar name="Maria da Silva" size="sm" />
            <Chip variant="tonal">Reposição</Chip>
          </div>
        </Card>
      ))}
    </div>
  );
}
```

#### Mídia

`media` leva a imagem de ponta a ponta acima do cabeçalho: a margem negativa e o raio do topo ficam com o kit, em qualquer densidade. A proporção fica com a imagem (`aspect-video object-cover`).

```tsx title="midia.tsx"
import ProductCard from "./product-card";
import { products } from "./products";

function ProductWithMedia() {
  return (
    <div className="w-full max-w-80">
      <ProductCard product={products[1]} />
    </div>
  );
}
```

```tsx title="product-card.tsx"
import { Button, Card, useFormat } from "@geminexus/reactify";

import type { Product } from "./products";

/**
 * Cartão de produto: a foto de ponta a ponta no topo (`media`), o nome como
 * título e, no rodapé, o preço ao lado da ação. Com `href`, o cartão inteiro
 * leva à página do produto; o botão fica acima do link e só adiciona.
 */
export default function ProductCard({ product, href }: { product: Product; href?: string }) {
  const { formatNumber, formatCount } = useFormat();
  const soldOut = product.stock === 0;
  return (
    <Card
      media={<img src={product.image} alt={product.alt} className="aspect-video object-cover" />}
      title={product.name}
      subtitle={soldOut ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
      href={href}
      // O rodapé desce até a base: na grade, preço e ação alinham entre os cartões.
      classNames={{ actions: "mt-auto" }}
      actions={
        <>
          <span className="me-auto text-title tabular-nums">
            {formatNumber("currency", product.price)}
          </span>
          <Button variant={soldOut ? "outlined" : "flat"} color={soldOut ? "neutral" : "primary"}>
            {soldOut ? "Avise-me" : "Adicionar"}
          </Button>
        </>
      }
    />
  );
}
```

```ts title="products.ts"
// No app, `image` é a URL da foto do produto. Aqui as ilustrações vão
// embutidas em SVG (data URI), para o exemplo não depender de rede.
const illustration = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">${body}</svg>`,
  )}`;

export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  alt: string;
}

export const products: Product[] = [
  {
    sku: "CAN-350",
    name: "Caneca de cerâmica 350 ml",
    category: "Cozinha",
    price: 39.9,
    stock: 214,
    alt: "Caneca de cerâmica terracota",
    image: illustration(
      '<rect width="640" height="360" fill="#EDE6DC"/><rect y="266" width="640" height="94" fill="#E0D6C8"/><ellipse cx="318" cy="270" rx="104" ry="12" fill="#CFC3B2"/><path d="M368 146h24a40 40 0 0 1 0 80h-24" fill="none" stroke="#B0603F" stroke-width="16"/><path d="M232 118h144v124a26 26 0 0 1-26 26h-92a26 26 0 0 1-26-26z" fill="#C7775A"/><ellipse cx="304" cy="118" rx="72" ry="10" fill="#9E5238"/><path d="M254 146v84" stroke="#DA9A7E" stroke-width="10" stroke-linecap="round"/>',
    ),
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    category: "Iluminação",
    price: 189,
    stock: 12,
    alt: "Luminária de mesa com cúpula amarela",
    image: illustration(
      '<rect width="640" height="360" fill="#E2E6EC"/><rect y="270" width="640" height="90" fill="#D3D9E1"/><ellipse cx="420" cy="276" rx="110" ry="14" fill="#F2E4BC"/><rect x="172" y="252" width="128" height="20" rx="10" fill="#3E4650"/><path d="M236 252 286 146 390 112" fill="none" stroke="#56606C" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="286" cy="146" r="12" fill="#3E4650"/><g transform="rotate(-24 396 110)"><path d="M376 100h40l34 78H342z" fill="#D2A64B"/><ellipse cx="396" cy="178" rx="54" ry="8" fill="#B88C35"/></g>',
    ),
  },
  {
    sku: "MOC-20L",
    name: "Mochila de lona 20 L",
    category: "Viagem",
    price: 229,
    stock: 0,
    alt: "Mochila de lona azul com bolso frontal",
    image: illustration(
      '<rect width="640" height="360" fill="#EEE4D8"/><rect y="268" width="640" height="92" fill="#E1D4C3"/><ellipse cx="320" cy="272" rx="100" ry="12" fill="#D0C1AC"/><path d="M290 92a30 30 0 0 1 60 0" fill="none" stroke="#4A5E78" stroke-width="12" stroke-linecap="round"/><rect x="236" y="84" width="168" height="186" rx="44" fill="#6F86A0"/><rect x="250" y="100" width="140" height="58" rx="28" fill="#819AB3"/><rect x="264" y="180" width="112" height="76" rx="18" fill="#5B7290"/><rect x="290" y="146" width="14" height="26" rx="4" fill="#D2A64B"/><rect x="336" y="146" width="14" height="26" rx="4" fill="#D2A64B"/>',
    ),
  },
  {
    sku: "GAR-750",
    name: "Garrafa térmica de inox 750 ml",
    category: "Cozinha",
    price: 69.9,
    stock: 3,
    alt: "Garrafa térmica verde de tampa preta",
    image: illustration(
      '<rect width="640" height="360" fill="#E6E3EC"/><rect y="270" width="640" height="90" fill="#D8D4E0"/><ellipse cx="320" cy="274" rx="70" ry="10" fill="#C3BECD"/><rect x="294" y="58" width="52" height="40" rx="10" fill="#3E3A36"/><rect x="284" y="88" width="72" height="186" rx="26" fill="#7C9A86"/><rect x="284" y="134" width="72" height="14" fill="#6A8874"/><rect x="284" y="236" width="72" height="12" fill="#6A8874"/>',
    ),
  },
];
```

#### Horizontal

O padrão, `"vertical"`, empilha as regiões; `layout="horizontal"` põe a mídia à esquerda, com a altura do cartão, o cabeçalho e o conteúdo no centro e as ações à direita, uma embaixo da outra, com a última (a principal) embaixo, na ordem do Tab. Aqui ele vale a partir de 640px de cartão (`breakpointsOf="container"` com `{ base: "vertical", sm: "horizontal" }`): numa coluna estreita, na tela larga ou no celular, o cartão empilha. Lado a lado, o centro pede ao menos 14rem; sem largura para ele e as ações, as ações descem para baixo do conteúdo. Na imagem, só `object-cover`; a largura da mídia vem de `--card-media-width`.

```tsx title="horizontal.tsx"
import { Button, Card, useFormat } from "@geminexus/reactify";

import { products } from "./products";

function HorizontalProduct() {
  const { formatNumber, formatCount } = useFormat();
  const lamp = products[1];
  return (
    <Card
      className="w-full max-w-3xl"
      // O layout segue a largura do cartão, não a da tela: lado a lado a
      // partir de 640px de cartão (`sm`); numa coluna estreita, empilhado.
      breakpointsOf="container"
      layout={{ base: "vertical", sm: "horizontal" }}
      // No horizontal, a foto ganha a altura do cartão e corta pelo `object-cover`.
      media={<img src={lamp.image} alt={lamp.alt} className="object-cover" />}
      title={lamp.name}
      subtitle={`${lamp.category} · ${formatCount(lamp.stock)} em estoque`}
      // A principal vai por último: na linha, na ponta; na coluna, embaixo.
      actions={
        <>
          <Button variant="outlined" color="neutral">
            Ver detalhes
          </Button>
          <Button variant="flat" color="primary">
            Adicionar
          </Button>
        </>
      }
    >
      <p className="max-w-[60ch] text-ui text-pretty">
        Braço de aço com duas articulações e cúpula amarela. Lâmpada de LED inclusa.
      </p>
      <span className="text-title tabular-nums">{formatNumber("currency", lamp.price)}</span>
    </Card>
  );
}
```

```ts title="products.ts"
// No app, `image` é a URL da foto do produto. Aqui as ilustrações vão
// embutidas em SVG (data URI), para o exemplo não depender de rede.
const illustration = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">${body}</svg>`,
  )}`;

export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  alt: string;
}

export const products: Product[] = [
  {
    sku: "CAN-350",
    name: "Caneca de cerâmica 350 ml",
    category: "Cozinha",
    price: 39.9,
    stock: 214,
    alt: "Caneca de cerâmica terracota",
    image: illustration(
      '<rect width="640" height="360" fill="#EDE6DC"/><rect y="266" width="640" height="94" fill="#E0D6C8"/><ellipse cx="318" cy="270" rx="104" ry="12" fill="#CFC3B2"/><path d="M368 146h24a40 40 0 0 1 0 80h-24" fill="none" stroke="#B0603F" stroke-width="16"/><path d="M232 118h144v124a26 26 0 0 1-26 26h-92a26 26 0 0 1-26-26z" fill="#C7775A"/><ellipse cx="304" cy="118" rx="72" ry="10" fill="#9E5238"/><path d="M254 146v84" stroke="#DA9A7E" stroke-width="10" stroke-linecap="round"/>',
    ),
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    category: "Iluminação",
    price: 189,
    stock: 12,
    alt: "Luminária de mesa com cúpula amarela",
    image: illustration(
      '<rect width="640" height="360" fill="#E2E6EC"/><rect y="270" width="640" height="90" fill="#D3D9E1"/><ellipse cx="420" cy="276" rx="110" ry="14" fill="#F2E4BC"/><rect x="172" y="252" width="128" height="20" rx="10" fill="#3E4650"/><path d="M236 252 286 146 390 112" fill="none" stroke="#56606C" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="286" cy="146" r="12" fill="#3E4650"/><g transform="rotate(-24 396 110)"><path d="M376 100h40l34 78H342z" fill="#D2A64B"/><ellipse cx="396" cy="178" rx="54" ry="8" fill="#B88C35"/></g>',
    ),
  },
  {
    sku: "MOC-20L",
    name: "Mochila de lona 20 L",
    category: "Viagem",
    price: 229,
    stock: 0,
    alt: "Mochila de lona azul com bolso frontal",
    image: illustration(
      '<rect width="640" height="360" fill="#EEE4D8"/><rect y="268" width="640" height="92" fill="#E1D4C3"/><ellipse cx="320" cy="272" rx="100" ry="12" fill="#D0C1AC"/><path d="M290 92a30 30 0 0 1 60 0" fill="none" stroke="#4A5E78" stroke-width="12" stroke-linecap="round"/><rect x="236" y="84" width="168" height="186" rx="44" fill="#6F86A0"/><rect x="250" y="100" width="140" height="58" rx="28" fill="#819AB3"/><rect x="264" y="180" width="112" height="76" rx="18" fill="#5B7290"/><rect x="290" y="146" width="14" height="26" rx="4" fill="#D2A64B"/><rect x="336" y="146" width="14" height="26" rx="4" fill="#D2A64B"/>',
    ),
  },
  {
    sku: "GAR-750",
    name: "Garrafa térmica de inox 750 ml",
    category: "Cozinha",
    price: 69.9,
    stock: 3,
    alt: "Garrafa térmica verde de tampa preta",
    image: illustration(
      '<rect width="640" height="360" fill="#E6E3EC"/><rect y="270" width="640" height="90" fill="#D8D4E0"/><ellipse cx="320" cy="274" rx="70" ry="10" fill="#C3BECD"/><rect x="294" y="58" width="52" height="40" rx="10" fill="#3E3A36"/><rect x="284" y="88" width="72" height="186" rx="26" fill="#7C9A86"/><rect x="284" y="134" width="72" height="14" fill="#6A8874"/><rect x="284" y="236" width="72" height="12" fill="#6A8874"/>',
    ),
  },
];
```

#### Layout pela largura do cartão

Com `breakpointsOf="container"`, o `layout` por breakpoint segue a largura do cartão, não a da tela: `{ base: "vertical", sm: "horizontal" }` deixa o de cima lado a lado (a partir de 640px de cartão, `sm`) e o estreito, empilhado, na mesma tela. O layout em vigor sai em `data-layout`.

```tsx title="layout-por-breakpoint.tsx"
import { Button, Card, useFormat } from "@geminexus/reactify";

import { products, type Product } from "./products";

function ProductRow({ product, className }: { product: Product; className?: string }) {
  const { formatNumber, formatCount } = useFormat();
  return (
    <Card
      className={className}
      // Horizontal a partir de 640px de cartão (`sm`); abaixo, empilhado.
      layout={{ base: "vertical", sm: "horizontal" }}
      breakpointsOf="container"
      media={<img src={product.image} alt={product.alt} className="object-cover" />}
      title={product.name}
      subtitle={`${product.sku} · ${formatCount(product.stock)} em estoque`}
      actions={
        <>
          <Button variant="outlined" color="neutral">
            Editar
          </Button>
          <Button variant="flat" color="primary">
            Repor estoque
          </Button>
        </>
      }
    >
      <span className="text-title tabular-nums">{formatNumber("currency", product.price)}</span>
    </Card>
  );
}

function LayoutByBreakpoint() {
  return (
    <div className="flex w-full flex-col gap-4">
      <ProductRow product={products[3]} className="w-full" />
      <ProductRow product={products[0]} className="w-full max-w-80" />
    </div>
  );
}
```

```ts title="products.ts"
// No app, `image` é a URL da foto do produto. Aqui as ilustrações vão
// embutidas em SVG (data URI), para o exemplo não depender de rede.
const illustration = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">${body}</svg>`,
  )}`;

export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  alt: string;
}

export const products: Product[] = [
  {
    sku: "CAN-350",
    name: "Caneca de cerâmica 350 ml",
    category: "Cozinha",
    price: 39.9,
    stock: 214,
    alt: "Caneca de cerâmica terracota",
    image: illustration(
      '<rect width="640" height="360" fill="#EDE6DC"/><rect y="266" width="640" height="94" fill="#E0D6C8"/><ellipse cx="318" cy="270" rx="104" ry="12" fill="#CFC3B2"/><path d="M368 146h24a40 40 0 0 1 0 80h-24" fill="none" stroke="#B0603F" stroke-width="16"/><path d="M232 118h144v124a26 26 0 0 1-26 26h-92a26 26 0 0 1-26-26z" fill="#C7775A"/><ellipse cx="304" cy="118" rx="72" ry="10" fill="#9E5238"/><path d="M254 146v84" stroke="#DA9A7E" stroke-width="10" stroke-linecap="round"/>',
    ),
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    category: "Iluminação",
    price: 189,
    stock: 12,
    alt: "Luminária de mesa com cúpula amarela",
    image: illustration(
      '<rect width="640" height="360" fill="#E2E6EC"/><rect y="270" width="640" height="90" fill="#D3D9E1"/><ellipse cx="420" cy="276" rx="110" ry="14" fill="#F2E4BC"/><rect x="172" y="252" width="128" height="20" rx="10" fill="#3E4650"/><path d="M236 252 286 146 390 112" fill="none" stroke="#56606C" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="286" cy="146" r="12" fill="#3E4650"/><g transform="rotate(-24 396 110)"><path d="M376 100h40l34 78H342z" fill="#D2A64B"/><ellipse cx="396" cy="178" rx="54" ry="8" fill="#B88C35"/></g>',
    ),
  },
  {
    sku: "MOC-20L",
    name: "Mochila de lona 20 L",
    category: "Viagem",
    price: 229,
    stock: 0,
    alt: "Mochila de lona azul com bolso frontal",
    image: illustration(
      '<rect width="640" height="360" fill="#EEE4D8"/><rect y="268" width="640" height="92" fill="#E1D4C3"/><ellipse cx="320" cy="272" rx="100" ry="12" fill="#D0C1AC"/><path d="M290 92a30 30 0 0 1 60 0" fill="none" stroke="#4A5E78" stroke-width="12" stroke-linecap="round"/><rect x="236" y="84" width="168" height="186" rx="44" fill="#6F86A0"/><rect x="250" y="100" width="140" height="58" rx="28" fill="#819AB3"/><rect x="264" y="180" width="112" height="76" rx="18" fill="#5B7290"/><rect x="290" y="146" width="14" height="26" rx="4" fill="#D2A64B"/><rect x="336" y="146" width="14" height="26" rx="4" fill="#D2A64B"/>',
    ),
  },
  {
    sku: "GAR-750",
    name: "Garrafa térmica de inox 750 ml",
    category: "Cozinha",
    price: 69.9,
    stock: 3,
    alt: "Garrafa térmica verde de tampa preta",
    image: illustration(
      '<rect width="640" height="360" fill="#E6E3EC"/><rect y="270" width="640" height="90" fill="#D8D4E0"/><ellipse cx="320" cy="274" rx="70" ry="10" fill="#C3BECD"/><rect x="294" y="58" width="52" height="40" rx="10" fill="#3E3A36"/><rect x="284" y="88" width="72" height="186" rx="26" fill="#7C9A86"/><rect x="284" y="134" width="72" height="14" fill="#6A8874"/><rect x="284" y="236" width="72" height="12" fill="#6A8874"/>',
    ),
  },
];
```

#### Ícone e ações no cabeçalho

`prependIcon` põe o ícone numa caixa tonal à frente do título, e `headerActions` alinha as ações a ele, à direita a partir de 640px de tela (`sm`); abaixo, elas descem para baixo do título.

```tsx title="cabecalho.tsx"
import { Button, Card, useFormat } from "@geminexus/reactify";
import { ReceiptTextIcon } from "lucide-react";

function InvoicesDue() {
  const { formatNumber } = useFormat();
  return (
    <Card
      className="w-full max-w-md"
      prependIcon={<ReceiptTextIcon aria-hidden />}
      title="Faturas a vencer"
      subtitle="Próximos 7 dias"
      headerActions={
        <Button variant="text" size="sm" href="/faturas?vence=7d">
          Ver todas
        </Button>
      }
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
        <dt className="text-muted-foreground">Faturas</dt>
        <dd className="tabular-nums">18</dd>
        <dt className="text-muted-foreground">Total</dt>
        <dd className="tabular-nums">{formatNumber("currency", 24_310.9)}</dd>
      </dl>
    </Card>
  );
}
```

#### Cartão clicável

Com `href`, o título vira o link e se estica sobre o cartão: clicar em qualquer ponto abre o produto, e o foco desenha o anel no cartão inteiro. `actions` e `headerActions` ficam acima do link e fazem a própria ação. Exige `title`.

```tsx title="clicavel.tsx"
import { Button, Card, Chip, useFormat } from "@geminexus/reactify";

import { products } from "./products";

function ClickableProduct() {
  const { formatNumber, formatCount } = useFormat();
  const lamp = products[1];
  return (
    <Card
      className="w-full max-w-80"
      media={<img src={lamp.image} alt={lamp.alt} className="aspect-video object-cover" />}
      title={lamp.name}
      href={`/produtos/${lamp.sku}`}
      subtitle={`${formatCount(lamp.stock)} em estoque`}
      // O chip e o botão ficam acima do link esticado: cada um faz a própria ação.
      headerActions={<Chip href="/produtos?categoria=iluminacao">{lamp.category}</Chip>}
      actions={
        <>
          <span className="me-auto text-title tabular-nums">
            {formatNumber("currency", lamp.price)}
          </span>
          <Button variant="flat" color="primary">
            Adicionar
          </Button>
        </>
      }
    />
  );
}
```

```ts title="products.ts"
// No app, `image` é a URL da foto do produto. Aqui as ilustrações vão
// embutidas em SVG (data URI), para o exemplo não depender de rede.
const illustration = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">${body}</svg>`,
  )}`;

export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  alt: string;
}

export const products: Product[] = [
  {
    sku: "CAN-350",
    name: "Caneca de cerâmica 350 ml",
    category: "Cozinha",
    price: 39.9,
    stock: 214,
    alt: "Caneca de cerâmica terracota",
    image: illustration(
      '<rect width="640" height="360" fill="#EDE6DC"/><rect y="266" width="640" height="94" fill="#E0D6C8"/><ellipse cx="318" cy="270" rx="104" ry="12" fill="#CFC3B2"/><path d="M368 146h24a40 40 0 0 1 0 80h-24" fill="none" stroke="#B0603F" stroke-width="16"/><path d="M232 118h144v124a26 26 0 0 1-26 26h-92a26 26 0 0 1-26-26z" fill="#C7775A"/><ellipse cx="304" cy="118" rx="72" ry="10" fill="#9E5238"/><path d="M254 146v84" stroke="#DA9A7E" stroke-width="10" stroke-linecap="round"/>',
    ),
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    category: "Iluminação",
    price: 189,
    stock: 12,
    alt: "Luminária de mesa com cúpula amarela",
    image: illustration(
      '<rect width="640" height="360" fill="#E2E6EC"/><rect y="270" width="640" height="90" fill="#D3D9E1"/><ellipse cx="420" cy="276" rx="110" ry="14" fill="#F2E4BC"/><rect x="172" y="252" width="128" height="20" rx="10" fill="#3E4650"/><path d="M236 252 286 146 390 112" fill="none" stroke="#56606C" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="286" cy="146" r="12" fill="#3E4650"/><g transform="rotate(-24 396 110)"><path d="M376 100h40l34 78H342z" fill="#D2A64B"/><ellipse cx="396" cy="178" rx="54" ry="8" fill="#B88C35"/></g>',
    ),
  },
  {
    sku: "MOC-20L",
    name: "Mochila de lona 20 L",
    category: "Viagem",
    price: 229,
    stock: 0,
    alt: "Mochila de lona azul com bolso frontal",
    image: illustration(
      '<rect width="640" height="360" fill="#EEE4D8"/><rect y="268" width="640" height="92" fill="#E1D4C3"/><ellipse cx="320" cy="272" rx="100" ry="12" fill="#D0C1AC"/><path d="M290 92a30 30 0 0 1 60 0" fill="none" stroke="#4A5E78" stroke-width="12" stroke-linecap="round"/><rect x="236" y="84" width="168" height="186" rx="44" fill="#6F86A0"/><rect x="250" y="100" width="140" height="58" rx="28" fill="#819AB3"/><rect x="264" y="180" width="112" height="76" rx="18" fill="#5B7290"/><rect x="290" y="146" width="14" height="26" rx="4" fill="#D2A64B"/><rect x="336" y="146" width="14" height="26" rx="4" fill="#D2A64B"/>',
    ),
  },
  {
    sku: "GAR-750",
    name: "Garrafa térmica de inox 750 ml",
    category: "Cozinha",
    price: 69.9,
    stock: 3,
    alt: "Garrafa térmica verde de tampa preta",
    image: illustration(
      '<rect width="640" height="360" fill="#E6E3EC"/><rect y="270" width="640" height="90" fill="#D8D4E0"/><ellipse cx="320" cy="274" rx="70" ry="10" fill="#C3BECD"/><rect x="294" y="58" width="52" height="40" rx="10" fill="#3E3A36"/><rect x="284" y="88" width="72" height="186" rx="26" fill="#7C9A86"/><rect x="284" y="134" width="72" height="14" fill="#6A8874"/><rect x="284" y="236" width="72" height="12" fill="#6A8874"/>',
    ),
  },
];
```

#### Carregando

Clique em Atualizar: `loading` corre a barra no topo e marca `aria-busy`, e o número anterior fica à mostra até o novo chegar. `slotProps.progress` ajusta a barra (`size`, `color`, classes).

```tsx title="carregando.tsx"
import { Button, Card } from "@geminexus/reactify";
import { RefreshCwIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

function TodayDeliveries() {
  const [loading, setLoading] = useState(false);
  const [time, setTime] = useState("14:20");
  const refresh = () => {
    setLoading(true);
    // Simula a resposta do servidor.
    setTimeout(() => {
      setTime("14:35");
      setLoading(false);
    }, 1500);
  };
  return (
    <Card
      className="w-full max-w-80"
      loading={loading}
      prependIcon={<TruckIcon aria-hidden />}
      title="Entregas de hoje"
      subtitle={`Atualizado às ${time}`}
      actions={
        <Button
          variant="outlined"
          color="neutral"
          size="sm"
          prependIcon={<RefreshCwIcon aria-hidden />}
          disabled={loading ? "Atualizando as entregas." : undefined}
          onClick={refresh}
        >
          Atualizar
        </Button>
      }
    >
      {/* O número anterior fica à mostra até o novo chegar. */}
      <div className="flex flex-col gap-1">
        <span className="text-display tabular-nums">42</span>
        <span className="text-meta text-muted-foreground">12 em rota, 3 com atraso</span>
      </div>
    </Card>
  );
}
```

#### Breakpoints do cartão

Com `breakpointsOf="container"`, os valores por breakpoint do conteúdo seguem a largura do cartão, não a da tela: no de cima, resumo e ações ficam lado a lado a partir de 640px de cartão (`sm`); no estreito, um embaixo do outro. Use quando a largura vem do pai.

```tsx title="conteiner.tsx"
import { Button, Card, Stack } from "@geminexus/reactify";

function OrderSummary({ className }: { className?: string }) {
  return (
    <Card
      className={className}
      title="Pedido 2026-0457"
      subtitle="Mercado Central · 42 itens em 3 volumes"
      breakpointsOf="container"
    >
      {/* Lado a lado a partir de 640px de cartão (`sm`); abaixo, um embaixo do outro. */}
      <Stack direction={{ base: "vertical", sm: "horizontal" }} gap="md" justify="between">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-meta">
          <dt className="text-muted-foreground">Entrega</dt>
          <dd>Expressa, até 10 dez</dd>
          <dt className="text-muted-foreground">Total</dt>
          <dd className="tabular-nums">R$ 1.345,60</dd>
        </dl>
        <Stack direction="horizontal" gap="sm" wrap>
          <Button variant="outlined" color="neutral">
            Imprimir
          </Button>
          <Button variant="flat" color="primary">
            Faturar pedido
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}

function CardAsContainer() {
  return (
    <div className="flex w-full flex-col gap-4">
      <OrderSummary className="w-full" />
      <OrderSummary className="w-full max-w-80" />
    </div>
  );
}
```

#### Seção sem quadro

Com `variant="plain"` e `headingLevel`, o cartão é uma seção da página: a raiz vira `<section>` nomeada pelo título. O fio entre as seções fica no `className` de quem as empilha.

```tsx title="secao.tsx"
import { Button, Card } from "@geminexus/reactify";

function ProductSections() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <Card
        variant="plain"
        headingLevel={2}
        title="Dados do produto"
        subtitle="Nome, código e categoria que aparecem no catálogo."
        headerActions={
          <Button variant="outlined" color="neutral">
            Editar
          </Button>
        }
      >
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-ui">
          <dt className="text-muted-foreground">Nome</dt>
          <dd>Caneca de cerâmica 350 ml</dd>
          <dt className="text-muted-foreground">SKU</dt>
          <dd className="font-mono">CAN-350</dd>
        </dl>
      </Card>
      {/* O fio entre as seções é de quem as empilha. */}
      <Card
        variant="plain"
        headingLevel={2}
        title="Preço e estoque"
        subtitle="Atualizados a cada venda, com conferência diária."
        headerActions={<Button variant="text">Ver histórico</Button>}
        className="border-t border-border pt-5"
      >
        <p className="text-ui tabular-nums">R$ 39,90 · 214 unidades em 2 depósitos</p>
      </Card>
    </div>
  );
}
```

### Slots

#### Trocar uma região

O cartão é um esqueleto: `slots` troca o conteúdo de uma região (`media`, `header`, `title`, `body`, `actions`) e mantém a caixa dela, com o lugar dela no layout. Em função, o slot recebe a prop da região e o padrão (`renderDefault`), para embrulhá-lo; aqui, o título ganha o estado e o rodapé, o total. Com `null`, a região sai.

```tsx title="slots.tsx"
import { Button, Card, Chip, useFormat } from "@geminexus/reactify";

function InvoiceWithSlots() {
  const { formatNumber } = useFormat();
  return (
    <Card
      className="w-full max-w-md"
      title="Fatura 2026-0412"
      subtitle="Distribuidora Horizonte · 3 parcelas"
      actions={
        <Button variant="flat" color="primary">
          Pagar fatura
        </Button>
      }
      slots={{
        // O título ganha o estado ao lado; o kit mantém o elemento do título.
        title: ({ title }) => (
          <span className="inline-flex flex-wrap items-center gap-2">
            {title}
            <Chip color="warning" density="compact">
              Vence em 3 dias
            </Chip>
          </span>
        ),
        // O rodapé embrulha o padrão: o total à esquerda e a ação à direita.
        actions: (_vars, renderDefault) => (
          <>
            <span className="me-auto text-title tabular-nums">
              {formatNumber("currency", 2480)}
            </span>
            {renderDefault()}
          </>
        ),
      }}
    >
      <p className="text-ui text-pretty">A primeira parcela já foi paga por boleto.</p>
    </Card>
  );
}
```

### Exemplos

#### Grade de produtos

Cada produto num cartão com a foto no topo, que leva à página dele. A grade põe quantas colunas de ao menos 14rem couberem, sem breakpoint; o rodapé desce até a base (`classNames.actions`), e preço e ação alinham entre os cartões.

```tsx title="grade-de-produtos.tsx"
import ProductCard from "./product-card";
import { products } from "./products";

function ProductGrid() {
  return (
    // Cada cartão tem ao menos 14rem: cabem quantas colunas a largura deixar.
    <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
      {products.map((product) => (
        <ProductCard key={product.sku} product={product} href={`/produtos/${product.sku}`} />
      ))}
    </div>
  );
}
```

```tsx title="product-card.tsx"
import { Button, Card, useFormat } from "@geminexus/reactify";

import type { Product } from "./products";

/**
 * Cartão de produto: a foto de ponta a ponta no topo (`media`), o nome como
 * título e, no rodapé, o preço ao lado da ação. Com `href`, o cartão inteiro
 * leva à página do produto; o botão fica acima do link e só adiciona.
 */
export default function ProductCard({ product, href }: { product: Product; href?: string }) {
  const { formatNumber, formatCount } = useFormat();
  const soldOut = product.stock === 0;
  return (
    <Card
      media={<img src={product.image} alt={product.alt} className="aspect-video object-cover" />}
      title={product.name}
      subtitle={soldOut ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
      href={href}
      // O rodapé desce até a base: na grade, preço e ação alinham entre os cartões.
      classNames={{ actions: "mt-auto" }}
      actions={
        <>
          <span className="me-auto text-title tabular-nums">
            {formatNumber("currency", product.price)}
          </span>
          <Button variant={soldOut ? "outlined" : "flat"} color={soldOut ? "neutral" : "primary"}>
            {soldOut ? "Avise-me" : "Adicionar"}
          </Button>
        </>
      }
    />
  );
}
```

```ts title="products.ts"
// No app, `image` é a URL da foto do produto. Aqui as ilustrações vão
// embutidas em SVG (data URI), para o exemplo não depender de rede.
const illustration = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">${body}</svg>`,
  )}`;

export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  alt: string;
}

export const products: Product[] = [
  {
    sku: "CAN-350",
    name: "Caneca de cerâmica 350 ml",
    category: "Cozinha",
    price: 39.9,
    stock: 214,
    alt: "Caneca de cerâmica terracota",
    image: illustration(
      '<rect width="640" height="360" fill="#EDE6DC"/><rect y="266" width="640" height="94" fill="#E0D6C8"/><ellipse cx="318" cy="270" rx="104" ry="12" fill="#CFC3B2"/><path d="M368 146h24a40 40 0 0 1 0 80h-24" fill="none" stroke="#B0603F" stroke-width="16"/><path d="M232 118h144v124a26 26 0 0 1-26 26h-92a26 26 0 0 1-26-26z" fill="#C7775A"/><ellipse cx="304" cy="118" rx="72" ry="10" fill="#9E5238"/><path d="M254 146v84" stroke="#DA9A7E" stroke-width="10" stroke-linecap="round"/>',
    ),
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    category: "Iluminação",
    price: 189,
    stock: 12,
    alt: "Luminária de mesa com cúpula amarela",
    image: illustration(
      '<rect width="640" height="360" fill="#E2E6EC"/><rect y="270" width="640" height="90" fill="#D3D9E1"/><ellipse cx="420" cy="276" rx="110" ry="14" fill="#F2E4BC"/><rect x="172" y="252" width="128" height="20" rx="10" fill="#3E4650"/><path d="M236 252 286 146 390 112" fill="none" stroke="#56606C" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="286" cy="146" r="12" fill="#3E4650"/><g transform="rotate(-24 396 110)"><path d="M376 100h40l34 78H342z" fill="#D2A64B"/><ellipse cx="396" cy="178" rx="54" ry="8" fill="#B88C35"/></g>',
    ),
  },
  {
    sku: "MOC-20L",
    name: "Mochila de lona 20 L",
    category: "Viagem",
    price: 229,
    stock: 0,
    alt: "Mochila de lona azul com bolso frontal",
    image: illustration(
      '<rect width="640" height="360" fill="#EEE4D8"/><rect y="268" width="640" height="92" fill="#E1D4C3"/><ellipse cx="320" cy="272" rx="100" ry="12" fill="#D0C1AC"/><path d="M290 92a30 30 0 0 1 60 0" fill="none" stroke="#4A5E78" stroke-width="12" stroke-linecap="round"/><rect x="236" y="84" width="168" height="186" rx="44" fill="#6F86A0"/><rect x="250" y="100" width="140" height="58" rx="28" fill="#819AB3"/><rect x="264" y="180" width="112" height="76" rx="18" fill="#5B7290"/><rect x="290" y="146" width="14" height="26" rx="4" fill="#D2A64B"/><rect x="336" y="146" width="14" height="26" rx="4" fill="#D2A64B"/>',
    ),
  },
  {
    sku: "GAR-750",
    name: "Garrafa térmica de inox 750 ml",
    category: "Cozinha",
    price: 69.9,
    stock: 3,
    alt: "Garrafa térmica verde de tampa preta",
    image: illustration(
      '<rect width="640" height="360" fill="#E6E3EC"/><rect y="270" width="640" height="90" fill="#D8D4E0"/><ellipse cx="320" cy="274" rx="70" ry="10" fill="#C3BECD"/><rect x="294" y="58" width="52" height="40" rx="10" fill="#3E3A36"/><rect x="284" y="88" width="72" height="186" rx="26" fill="#7C9A86"/><rect x="284" y="134" width="72" height="14" fill="#6A8874"/><rect x="284" y="236" width="72" height="12" fill="#6A8874"/>',
    ),
  },
];
```

#### Cartões de métrica

O resumo de uma área: o ícone e o link do relatório no cabeçalho, e a `Metric` no conteúdo, com a variação dita em texto.

```tsx title="metricas.tsx"
import { Button, Card, Metric } from "@geminexus/reactify";
import { PackageCheckIcon, WalletIcon } from "lucide-react";

function WeekCards() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-4">
      <Card
        prependIcon={<WalletIcon aria-hidden />}
        title="Receita da semana"
        subtitle="30 nov a 6 dez"
        headerActions={
          <Button variant="text" size="sm" href="/relatorios/receita">
            Relatório
          </Button>
        }
      >
        <Metric
          label="Faturado"
          value={48_200}
          format="currency"
          delta={{ value: 0.12, format: "percent", label: "vs. semana anterior", goodWhen: "up" }}
        />
      </Card>
      <Card
        prependIcon={<PackageCheckIcon aria-hidden />}
        title="Entregas no prazo"
        subtitle="30 nov a 6 dez"
        headerActions={
          <Button variant="text" size="sm" href="/entregas?periodo=semana">
            Entregas
          </Button>
        }
      >
        <Metric
          label="No prazo"
          value={0.947}
          format="percent"
          fractionDigits={1}
          delta={{ value: -0.012, label: "vs. semana anterior", goodWhen: "up" }}
        />
      </Card>
    </div>
  );
}
```

#### Vazio

Sem itens, o cartão explica o que falta e oferece a ação que resolve, em vez de ficar em branco.

```tsx title="vazio.tsx"
import { Button, Card } from "@geminexus/reactify";
import { CalendarPlusIcon, PackageOpenIcon } from "lucide-react";

function NoDeliveries() {
  return (
    <Card className="w-full max-w-96" title="Entregas de hoje">
      {/* Sem itens, o cartão diz o que falta e a ação que resolve. */}
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <PackageOpenIcon aria-hidden className="size-8 text-muted-foreground" />
        <span className="text-ui text-foreground">Nenhuma entrega agendada para hoje.</span>
        <span className="max-w-[40ch] text-meta text-muted-foreground">
          As entregas aparecem aqui quando um pedido é faturado com data para hoje.
        </span>
        {/* A ação fica no bloco do vazio, alinhada com ele, não no rodapé. */}
        <Button
          variant="outlined"
          color="neutral"
          prependIcon={<CalendarPlusIcon aria-hidden />}
          className="mt-2"
        >
          Agendar entrega
        </Button>
      </div>
    </Card>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | No cartão clicável, leva ao link (o título) e depois às ações. |
| `Enter` | No link do cartão, abre o destino. |

- Com `href`, o cartão é um link só, nomeado pelo título; as ações não entram nele.
- Com `headingLevel`, a raiz é uma `region` nomeada pelo título, no nível de heading dado. Sem ele, o cartão não vira landmark: seis cartões numa grade não viram seis regiões.
- O carregando marca `aria-busy` e anuncia a barra como Carregando.
- A imagem da mídia precisa de `alt`; a decorativa leva `alt` vazio.

## Quando usar e quando não usar

Use para o resumo de um recurso, um grupo de campos, um bloco de detalhe ou a vitrine de itens com imagem.

- Para item de lista clicável, use a **List**.
- Para dividir a página em blocos sem quadro, use `variant="plain"` com `headingLevel`.
- Cartão dentro de cartão, não: separe por fio ou espaço.

## Veja também

- [Metric](https://geminexus.github.io/Reactify/componentes/metric.md)
- [List](https://geminexus.github.io/Reactify/componentes/list.md)
