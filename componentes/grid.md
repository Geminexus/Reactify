# Grid

Grade que põe quantas colunas couberem com a largura mínima pedida, sem breakpoint, seguindo o espaço que tem.

```tsx
import { Grid } from "@geminexus/reactify";
```

## API

### Props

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

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-fit` (`"fit" | "fill"`): O modo de encaixe (`fit`).

Tipos do kit citados: [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [RevealEffect](https://geminexus.github.io/Reactify/api/tipos/RevealEffect.md), [SpaceToken](https://geminexus.github.io/Reactify/api/tipos/SpaceToken.md).

## Guia

### Props

#### Largura mínima

`minItemWidth` é a menor largura de um item (padrão `16`): a grade põe quantas colunas couberem com ao menos essa largura e divide a sobra entre elas. Número é rem; texto, qualquer comprimento CSS. Num espaço mais estreito que a largura mínima, fica uma coluna só, sem estouro.

```tsx title="largura-minima.tsx"
import { Grid } from "@geminexus/reactify";

const categories = ["Cozinha", "Iluminação", "Viagem", "Papelaria", "Áudio", "Jardim"];

function Tiles() {
  return categories.map((category) => (
    <div
      key={category}
      className="rounded-md border border-border bg-card px-3 py-2 text-ui text-foreground"
    >
      {category}
    </div>
  ));
}

function MinItemWidth() {
  return (
    <div className="flex w-full flex-col gap-6">
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">minItemWidth={"{8}"}</p>
        <Grid minItemWidth={8} gap="sm">
          <Tiles />
        </Grid>
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">minItemWidth={"{16}"}</p>
        <Grid minItemWidth={16} gap="sm">
          <Tiles />
        </Grid>
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">minItemWidth="220px"</p>
        <Grid minItemWidth="220px" gap="sm">
          <Tiles />
        </Grid>
      </section>
    </div>
  );
}
```

#### Fit e fill

`fit` é `"fit"`, `"fill"` (padrão `"fit"`). A diferença só aparece com poucos itens: `fit` estica os que há até ocupar a linha; `fill` mantém a largura das colunas, e dois cartões não viram duas metades da tela.

```tsx title="fit-e-fill.tsx"
import { Grid } from "@geminexus/reactify";

import ProductCard from "./product-card";
import { products } from "./products";

const firstTwo = products.slice(0, 2);

function FitAndFill() {
  return (
    <div className="flex w-full flex-col gap-6">
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">fit (padrão)</p>
        {/* Dois cartões dividem a linha inteira. */}
        <Grid minItemWidth={13}>
          {firstTwo.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </Grid>
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">fill</p>
        {/* As colunas mantêm a largura; o resto da linha fica vazio. */}
        <Grid minItemWidth={13} fit="fill">
          {firstTwo.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </Grid>
      </section>
    </div>
  );
}
```

```tsx title="product-card.tsx"
import { Button, Card, Chip, useFormat } from "@geminexus/reactify";

import type { Product } from "./products";

/**
 * Cartão de produto da grade: a categoria num selo, o nome, o estoque e, no
 * rodapé, o preço ao lado da ação. O rodapé desce até a base, para o preço
 * alinhar entre os cartões da mesma linha.
 */
export default function ProductCard({ product }: { product: Product }) {
  const { formatNumber, formatCount } = useFormat();
  const soldOut = product.stock === 0;
  return (
    <Card
      title={product.name}
      subtitle={soldOut ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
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

```ts title="products.ts"
export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export const products: Product[] = [
  {
    sku: "CAN-350",
    name: "Caneca de cerâmica 350 ml",
    category: "Cozinha",
    price: 39.9,
    stock: 214,
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    category: "Iluminação",
    price: 189,
    stock: 12,
  },
  { sku: "MOC-020", name: "Mochila de lona 20 L", category: "Viagem", price: 249, stock: 48 },
  { sku: "CAD-A5", name: "Caderno pautado A5", category: "Papelaria", price: 28.5, stock: 530 },
  { sku: "GAR-750", name: "Garrafa térmica 750 ml", category: "Cozinha", price: 119, stock: 0 },
  { sku: "FON-BT", name: "Fone sem fio com estojo", category: "Áudio", price: 329, stock: 7 },
];
```

#### Teto de colunas

`maxColumns` limita as colunas, por mais larga que a grade fique: quatro planos em 2 × 2, e não numa linha só. Abaixo do teto, a grade segue a largura mínima.

```tsx title="teto-de-colunas.tsx"
import { Card, Grid } from "@geminexus/reactify";

const plans = [
  { id: "inicial", name: "Inicial", price: "R$ 0", detail: "Até 50 pedidos por mês" },
  { id: "loja", name: "Loja", price: "R$ 89", detail: "Pedidos sem limite e 3 usuários" },
  { id: "rede", name: "Rede", price: "R$ 249", detail: "Várias lojas e estoque por depósito" },
  {
    id: "sob-medida",
    name: "Sob medida",
    price: "A combinar",
    detail: "Integrações e suporte dedicado",
  },
];

function MaxColumns() {
  return (
    // Quatro planos caberiam numa linha só na tela larga; o teto os deixa em 2 × 2.
    <Grid minItemWidth={12} maxColumns={2}>
      {plans.map((plan) => (
        <Card key={plan.id} title={plan.name} subtitle={plan.detail}>
          <span className="text-title tabular-nums">{plan.price}</span>
        </Card>
      ))}
    </Grid>
  );
}
```

#### Espaço

`gap` usa a escala de espaço do kit (padrão `"md"`). Um token vale para os dois eixos; `{ x, y }` dá um por eixo.

```tsx title="espaco.tsx"
import { Grid } from "@geminexus/reactify";

const shelves = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3", "D1", "D2", "D3"];

function GridGap() {
  return (
    // 8px entre as colunas e 24px entre as linhas: as prateleiras leem por fileira.
    <Grid minItemWidth={5} gap={{ x: "sm", y: "lg" }} className="w-full">
      {shelves.map((shelf) => (
        <div
          key={shelf}
          className="rounded-md bg-muted px-3 py-2 text-center text-ui font-semibold tabular-nums"
        >
          {shelf}
        </div>
      ))}
    </Grid>
  );
}
```

### Exemplos

#### Catálogo de produtos

A forma mais comum: cartões iguais, com uma largura mínima. Troque a largura do quadro para Tablet e Celular e veja as colunas mudarem sem nenhum breakpoint no código.

```tsx title="catalogo.tsx"
import { Grid } from "@geminexus/reactify";

import ProductCard from "./product-card";
import { products } from "./products";

function ProductCatalog() {
  return (
    // Cada cartão pede ao menos 14rem; a grade decide quantos cabem por linha.
    <Grid minItemWidth={14}>
      {products.map((product) => (
        <ProductCard key={product.sku} product={product} />
      ))}
    </Grid>
  );
}
```

```tsx title="product-card.tsx"
import { Button, Card, Chip, useFormat } from "@geminexus/reactify";

import type { Product } from "./products";

/**
 * Cartão de produto da grade: a categoria num selo, o nome, o estoque e, no
 * rodapé, o preço ao lado da ação. O rodapé desce até a base, para o preço
 * alinhar entre os cartões da mesma linha.
 */
export default function ProductCard({ product }: { product: Product }) {
  const { formatNumber, formatCount } = useFormat();
  const soldOut = product.stock === 0;
  return (
    <Card
      title={product.name}
      subtitle={soldOut ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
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

```ts title="products.ts"
export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export const products: Product[] = [
  {
    sku: "CAN-350",
    name: "Caneca de cerâmica 350 ml",
    category: "Cozinha",
    price: 39.9,
    stock: 214,
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    category: "Iluminação",
    price: 189,
    stock: 12,
  },
  { sku: "MOC-020", name: "Mochila de lona 20 L", category: "Viagem", price: 249, stock: 48 },
  { sku: "CAD-A5", name: "Caderno pautado A5", category: "Papelaria", price: 28.5, stock: 530 },
  { sku: "GAR-750", name: "Garrafa térmica 750 ml", category: "Cozinha", price: 119, stock: 0 },
  { sku: "FON-BT", name: "Fone sem fio com estojo", category: "Áudio", price: 329, stock: 7 },
];
```

#### Dentro de um painel estreito

A grade mede o espaço que tem, não a tela. A mesma `minItemWidth` abre várias colunas na área principal e uma só dentro do cartão da lateral.

```tsx title="painel-estreito.tsx"
import { Card, Col, Grid, Row, useFormat } from "@geminexus/reactify";

import ProductCard from "./product-card";
import { products } from "./products";

function NarrowPanel() {
  const { formatNumber } = useFormat();
  return (
    <Row>
      <Col cols={12} md={8}>
        {/* Na coluna larga, a mesma grade abre duas ou três colunas. */}
        <Grid minItemWidth={13}>
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </Grid>
      </Col>
      <Col cols={12} md={4}>
        <Card title="Vistos há pouco" subtitle="Nesta visita">
          {/* Na lateral só cabe uma coluna: a grade segue o cartão, não a tela. */}
          <Grid minItemWidth={13} gap="sm">
            {products.slice(3).map((product) => (
              <div
                key={product.sku}
                className="flex flex-col rounded-md bg-muted px-3 py-2 text-ui"
              >
                <span className="font-semibold">{product.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {formatNumber("currency", product.price)}
                </span>
              </div>
            ))}
          </Grid>
        </Card>
      </Col>
    </Row>
  );
}
```

```tsx title="product-card.tsx"
import { Button, Card, Chip, useFormat } from "@geminexus/reactify";

import type { Product } from "./products";

/**
 * Cartão de produto da grade: a categoria num selo, o nome, o estoque e, no
 * rodapé, o preço ao lado da ação. O rodapé desce até a base, para o preço
 * alinhar entre os cartões da mesma linha.
 */
export default function ProductCard({ product }: { product: Product }) {
  const { formatNumber, formatCount } = useFormat();
  const soldOut = product.stock === 0;
  return (
    <Card
      title={product.name}
      subtitle={soldOut ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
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

```ts title="products.ts"
export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export const products: Product[] = [
  {
    sku: "CAN-350",
    name: "Caneca de cerâmica 350 ml",
    category: "Cozinha",
    price: 39.9,
    stock: 214,
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    category: "Iluminação",
    price: 189,
    stock: 12,
  },
  { sku: "MOC-020", name: "Mochila de lona 20 L", category: "Viagem", price: 249, stock: 48 },
  { sku: "CAD-A5", name: "Caderno pautado A5", category: "Papelaria", price: 28.5, stock: 530 },
  { sku: "GAR-750", name: "Garrafa térmica 750 ml", category: "Cozinha", price: 119, stock: 0 },
  { sku: "FON-BT", name: "Fone sem fio com estojo", category: "Áudio", price: 329, stock: 7 },
];
```

#### Grid ou Row e Col

Itens iguais, em quantas colunas couberem, são da `Grid`. Áreas com proporção fixa (o conteúdo em 8 de 12 e o resumo em 4) são da `Row` com `Col`, que troca a divisão por breakpoint. As duas se combinam: a `Grid` vive dentro de uma `Col`.

```tsx title="grid-ou-row.tsx"
import { Button, Card, Col, DescriptionList, Grid, Row } from "@geminexus/reactify";

const metrics = [
  { id: "pedidos", label: "Pedidos hoje", value: "128" },
  { id: "separacao", label: "Em separação", value: "23" },
  { id: "transporte", label: "Em transporte", value: "61" },
  { id: "atrasados", label: "Atrasados", value: "4" },
];

function GridOrRow() {
  return (
    // Proporção fixa entre as duas áreas (8 + 4): Row e Col.
    <Row>
      <Col cols={12} md={8}>
        {/* Itens iguais, em quantas colunas couberem: Grid. */}
        <Grid minItemWidth={9} gap="sm">
          {metrics.map((metric) => (
            <Card key={metric.id} density="compact" title={metric.label}>
              <span className="text-section tabular-nums">{metric.value}</span>
            </Card>
          ))}
        </Grid>
      </Col>
      <Col cols={12} md={4}>
        <Card
          title="Próxima coleta"
          actions={
            <Button variant="flat" color="primary" block>
              Imprimir romaneio
            </Button>
          }
        >
          <DescriptionList
            items={[
              { label: "Transportadora", value: "Rota Sul" },
              { label: "Horário", value: "14h" },
              { label: "Volumes", value: "37" },
            ]}
          />
        </Card>
      </Col>
    </Row>
  );
}
```

## Acessibilidade

- A grade é só layout: um `div` sem papel. A ordem de leitura e de Tab é a ordem dos filhos no código, linha a linha.
- Para uma lista de itens (produtos, pedidos), dê a semântica nos filhos ou em volta: a grade repassa as props nativas (`role="list"` na raiz e `role="listitem"` em cada item).
- Com zoom ou fonte ampliada, cabem menos colunas e os itens descem de linha: nada é cortado nem rola de lado.

## Quando usar e quando não usar

Use para itens do mesmo tipo e do mesmo peso lado a lado: cartões de produto, métricas, planos, categorias.

- Para áreas com proporção fixa (conteúdo em 8 e lateral em 4), use a **Row** com **Col**.
- Para uma fileira que quebra pelo tamanho de cada item (filtros, selos), use a **Stack** em `horizontal`.
- Para uma fileira que rola de lado em vez de quebrar, use a **ScrollRow**.
- Para registros com colunas e ordenação, use a **DataTable**.

## Veja também

- [Row](https://geminexus.github.io/Reactify/componentes/row.md)
- [Stack](https://geminexus.github.io/Reactify/componentes/stack.md)
- [Card](https://geminexus.github.io/Reactify/componentes/card.md)
- [Section](https://geminexus.github.io/Reactify/componentes/section.md)
