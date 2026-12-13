# Pagination

Troca a página de uma lista longa. Mostra a janela de números na tela larga e “Página X de Y” no celular, com alvo de toque de 44px.

```tsx
import { Pagination } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `page` | `number` | — | Página atual, a partir de 1 (controlado: quem passa `page` a troca no `onPageChange`). Sem ela, a paginação guarda a página sozinha. Acima de `pageCount`, desenha a última página, sem chamar o `onPageChange`: quem controla corrige o próprio estado quando o total diminui. |
| `defaultPage` | `number` | `1` | Página inicial sem controlar (padrão 1). |
| `pageCount` (obrigatória) | `number` | — | Total de páginas. |
| `disabled` | `boolean` | — | Desabilita todos os botões (enquanto a página nova carrega, por exemplo); a página atual segue marcada e anunciada. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Altura dos botões a partir de `sm` (640px): `compact` 32px, `default` 36px, `comfortable` 40px. Abaixo de `sm` o alvo de toque fica em 44px. Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", lg: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta à da subárvore. |
| `rounded` | `KitRounded` | — | Raio dos botões, no lugar do raio padrão do botão. |
| `layout` (aceita breakpoint) | `Responsive<PaginationLayout>` | — | O desenho (padrão `numbers`): - `numbers`: janela de números com reticências a partir de `sm` (640px) de tela, se ela cabe na largura da peça; abaixo disso, ou numa coluna estreita, só anterior, "Página X de Y" e próxima. Com a janela à vista, "Página X de Y" fica oculto, mas lido por leitor de tela. - `arrows`: só anterior e próxima; "Página X de Y" fica oculto, mas lido por leitor de tela (`aria-live`). - `edges`: primeira, anterior, "X de Y", próxima e última. - `compact`: anterior, "Página X de Y" e próxima. Sozinho, só `numbers` muda com a largura. Aceita valor por breakpoint (`{ mobile: "arrows" }`: só as setas no celular e, acima, o padrão), pela tela ou pelo contêiner em volta (cartão, painel). Resolvido por JS, porque troca os botões que existem: no servidor vale o da `base`, e a troca acontece na hidratação. Na DataTable, o rodapé usa a Pagination sem prop própria: o desenho vem dos padrões (`KitDefaults`, chave `Pagination`). |
| `showEdges` | `boolean` | `false` | Só em `numbers`: primeira e última página (« e ») nas pontas. Seguem a visibilidade dos números: abaixo de `sm` somem com eles. |
| `siblings` | `number` | — | Páginas de cada lado da atual na janela de `numbers` (padrão 1). |
| `boundaries` | `number` | — | Páginas coladas em cada ponta da janela de `numbers` (padrão 1). |
| `className` | `string` | — | Classes extras na raiz da paginação (o `nav`). |
| `classNames` | `ClassNames<PaginationPart>` | — | Classes por parte (`paginationParts`): `first`, `prev`, `next` e `last` (os botões de seta), `page` (cada número que não é o atual), `current` (só a página atual, no lugar de `page`), `ellipsis` (as reticências) e `summary` (o texto "X de Y"). Em `numbers`, os números, as reticências e as bordas só aparecem a partir de `sm` (640px), quando a janela cabe na peça, e o `summary` no caso contrário (com a janela à vista, ele segue montado como `sr-only`), por classes responsivas do kit: para vencê-las, use a mesma variante (`sm:block` nas partes da janela, `sm:not-sr-only` no `summary`). |
| `slots` | `Slots<{ summary: { page: number; pageCount: number; }; }>` | — | Conteúdo do `summary`, em todo desenho (inclusive o `sr-only` de `arrows` e o de `numbers` com a janela à vista); recebe `{ page, pageCount }` e o padrão. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onPageChange` | `(page: number) => void` | Recebe a página escolhida (a partir de 1), nos dois modos. |

### Slots

- `slots.summary`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ page: number; pageCount: number; }>`

### Partes

- `className`
  - `data-overflow` (`"none" | "collapsed"`): `collapsed`: em `numbers`, medida a peça, a janela de números não cabe na largura dela e vira o resumo (abaixo de `sm` de tela, o resumo vem pelo CSS e o valor segue `none`). `none`: a janela cabe, ou o `layout` não tem janela.
- `classNames.first`
- `classNames.prev`
- `classNames.next`
- `classNames.last`
- `classNames.page`
- `classNames.current`
- `classNames.ellipsis`
- `classNames.summary`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [PaginationLayout](https://geminexus.github.io/Reactify/api/tipos/PaginationLayout.md), [PaginationPart](https://geminexus.github.io/Reactify/api/tipos/PaginationPart.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Anatomia

- `className`: Raiz
- `classNames.first`: Primeira página
- `classNames.prev`: Página anterior
- `classNames.next`: Próxima página
- `classNames.last`: Última página
- `classNames.page`: Número de página
- `classNames.current`: Página atual
- `classNames.ellipsis`: Reticências
- `classNames.summary`: Resumo “X de Y” (celular)

## Guia

### Props

#### Layout

`numbers` (o padrão) mostra a janela de números a partir de 640px (`sm`) de tela, quando ela cabe na largura da peça; abaixo disso, ou numa coluna estreita, só anterior, “Página X de Y” e próxima. `edges` traz primeira e última; `compact`, o resumo entre as setas; `arrows`, só as setas, com o resumo lido pelo leitor de tela.

```tsx title="layouts.tsx"
import { Pagination } from "@geminexus/reactify";

const layouts = ["numbers", "edges", "compact", "arrows"] as const;

function Layouts() {
  return (
    <div className="flex w-full flex-col gap-5">
      {layouts.map((layout) => (
        <div key={layout} className="flex flex-col gap-2">
          <code className="font-mono text-meta text-muted-foreground">{layout}</code>
          <Pagination layout={layout} pageCount={24} defaultPage={7} />
        </div>
      ))}
    </div>
  );
}
```

#### Janela de números

`siblings` é quantas páginas aparecem de cada lado da atual, e `boundaries`, quantas ficam coladas em cada ponta (as duas valem 1). As reticências nunca escondem uma página só. `showEdges` põe « e » nas pontas.

```tsx title="janela.tsx"
import { Pagination } from "@geminexus/reactify";

function PageWindow() {
  return (
    <div className="flex w-full flex-col gap-5">
      <Pagination pageCount={48} defaultPage={20} />
      <Pagination pageCount={48} defaultPage={20} siblings={2} boundaries={2} showEdges />
    </div>
  );
}
```

#### Densidade e raio

`density` dá a altura dos botões a partir de 640px (`sm`): 32, 36 ou 40px. Abaixo, o alvo de toque fica em 44px em qualquer densidade. `rounded` troca o raio.

```tsx title="densidade.tsx"
import { Pagination } from "@geminexus/reactify";

const densities = ["compact", "default", "comfortable"] as const;

function Density() {
  return (
    <div className="flex w-full flex-col gap-5">
      {densities.map((density) => (
        <div key={density} className="flex flex-col gap-2">
          <code className="font-mono text-meta text-muted-foreground">{density}</code>
          <Pagination density={density} rounded="full" pageCount={9} defaultPage={3} />
        </div>
      ))}
    </div>
  );
}
```

### Slots

#### Resumo

O slot `summary` troca o texto “X de Y” em todo layout que o mostra; recebe `{ page, pageCount }` e o padrão.

```tsx title="resumo.tsx"
import { Pagination } from "@geminexus/reactify";

function Summary() {
  return (
    <Pagination
      layout="compact"
      pageCount={14}
      defaultPage={3}
      slots={{
        summary: ({ page, pageCount }) => (
          <span className="tabular-nums">
            Faturas {(page - 1) * 20 + 1}–{Math.min(page * 20, 271)} de 271 ·{" "}
            <span className="text-muted-foreground">
              página {page}/{pageCount}
            </span>
          </span>
        ),
      }}
    />
  );
}
```

### Exemplos

#### Lista de pedidos

O `useCollection` corta a página e dá o `pageCount`; o `onPageChange` busca a página nova, e `disabled` trava os botões enquanto ela chega, com a atual ainda marcada. Abaixo de 768px (`mobile`), o `layout` vira `compact`.

```tsx title="lista-de-pedidos.tsx"
import { List, Pagination, useCollection, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { orders } from "./pedidos";

// Fora do render: o mesmo objeto a cada render.
const options = { defaultState: { pageSize: 8 } } as const;

/** Trocar de página leva 400 ms, como uma busca ao servidor. */
const fetchPage = () => new Promise((resolve) => setTimeout(resolve, 400));

function OrderList() {
  const { formatNumber } = useFormat();
  const collection = useCollection(orders, options);
  const [loading, setLoading] = useState(false);
  const goToPage = async (page: number) => {
    setLoading(true);
    await fetchPage();
    collection.setPage(page);
    setLoading(false);
  };
  return (
    <div className="flex w-full flex-col gap-4">
      <List
        label="Pedidos"
        items={collection.items}
        loading={loading}
        render={(order) => ({
          id: order.id,
          title: order.customer,
          description: `${order.id} · ${order.status}`,
          details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
        })}
      />
      <Pagination
        page={collection.page}
        pageCount={collection.pageCount}
        onPageChange={goToPage}
        disabled={loading}
        layout={{ mobile: "compact" }}
        className="self-center"
      />
    </div>
  );
}
```

```ts title="pedidos.ts"
// 47 pedidos da loja, do mais novo ao mais antigo.
const customers = [
  "Mercado Bom Preço",
  "Padaria Pão Quente",
  "Ana Beatriz Costa",
  "Armazém Santa Luzia",
  "Bruno Almeida",
  "Empório do Centro",
  "Carla Mendes Ribeiro",
];
const statuses = ["Em separação", "Despachado", "Entregue"] as const;

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: (typeof statuses)[number];
}

export const orders: Order[] = Array.from({ length: 47 }, (_, index) => ({
  id: `#${4821 - index}`,
  customer: customers[index % customers.length],
  total: 89.9 + ((index * 137) % 1200),
  status: statuses[index % statuses.length],
}));
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Passa pelos botões, na ordem. |
| `Enter` `Espaço` | Vai à página do botão. |

- A paginação é um `nav` com nome (“Paginação”).
- A página atual traz `aria-current="page"`; cada número tem nome (“Página 3”).
- As setas têm nome (“Página anterior”, “Próxima página”).
- Desabilitada, a página atual segue marcada e anunciada.

## Quando usar e quando não usar

Use quando a lista é longa e a pessoa precisa saber onde está ou voltar a uma página.

- Numa tabela, a **DataTable** já traz a paginação no rodapé.
- Para um feed que só desce, prefira carregar mais no fim.

## Veja também

- [DataTable](https://geminexus.github.io/Reactify/componentes/data-table.md)
- [List](https://geminexus.github.io/Reactify/componentes/list.md)
