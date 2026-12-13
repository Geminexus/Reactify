# ScrollRow

Fileira que rola na horizontal: chips, avatares, cards e capas, com setas nas pontas, gesto, esmaecimento e seleção opcional.

```tsx
import { ScrollRow, ScrollRowItem } from "@geminexus/reactify";
```

## API

### ScrollRow

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | Os itens. Cada filho direto é um item; `ScrollRowItem` dá valor e estado. |
| `label` | `string` | — | Nome acessível da fileira (a lista e, quando vira parada de Tab, a região). |
| `arrows` (aceita breakpoint) | `Responsive<ScrollRowArrows>` | `{ mobile: "never" }` | Setas: `auto` só com estouro (a da ponta some), `always` sempre (a da ponta fica desabilitada), `never` nunca. Por breakpoint, resolvido por CSS. Padrão: `{ mobile: "never" }` sobre `auto` (no celular, o gesto e o esmaecimento bastam). No `auto`, as setas ficam por cima das pontas esmaecidas e não ocupam espaço; no `always`, a lista recua a largura da seta nas duas pontas, para a seta fixa não cobrir o primeiro e o último item. |
| `swipe` (aceita breakpoint) | `Responsive<boolean>` | `true` | Rola pelo gesto (dedo, trackpad, arraste do mouse). `false`: só as setas e o foco rolam. Por breakpoint. Padrão: `true`. |
| `step` | `ScrollRowStep` | `"page"` | Passo das setas: `page` leva o primeiro item cortado à ponta oposta; `item` traz o próximo item cortado inteiro à vista. Padrão: `"page"`. |
| `snap` | `ScrollRowSnap \| false` | `false` | Onde o item para ao soltar o gesto. Padrão: `false` (sem snap). |
| `centerActive` | `boolean` | `false` | O item ativo (o marcado ou o link da página atual, `aria-current`) e o item clicado vão para o centro. Padrão: `false` (o ativo só entra à vista e o clique não rola). A fileira acha o link ativo a cada render dela: a rota vem do `currentPath` do `KitProvider`, que a renderiza de novo. Um link que marca `aria-current` sozinho, sem render da fileira, não é trazido à vista. |
| `bleed` (aceita breakpoint) | `Responsive<boolean>` | `false` | A fileira vaza até a borda da página (`--page-gutter` da `Page` e do `Container`); o primeiro item segue alinhado ao conteúdo (com `arrows` em `always`, recuado da largura da seta). Fora deles não faz nada. Por breakpoint (`{ mobile: true }`). Padrão: `false`. |
| `gap` (aceita breakpoint) | `Responsive<SpaceToken>` | `"sm"` | Espaço entre os itens, da escala. Por breakpoint. Padrão: `"sm"`. |
| `itemWidth` (aceita breakpoint) | `Responsive<string>` | — | Largura de cada item: um token de espaço (`"44"`, 44 × `--spacing`), um valor CSS (`"176px"`, `"11rem"`, `"var(--capa)"`) ou `"auto"`. Por breakpoint (`{ base: "36", md: "44" }`); abaixo do primeiro breakpoint dado, `auto`. O conteúdo do item ocupa a largura toda e encolhe com ela (o texto quebra): cartões e capas saem do mesmo tamanho. `%` não vale (a lista cresce com os itens); valor inválido avisa em dev e vale `auto`. Padrão: sem largura (cada item mede o próprio conteúdo). Um item só muda pelo `style={{ width }}` do `ScrollRowItem` (uma classe de largura perde para a do breakpoint). |
| `value` | `string \| null` | — | Item marcado (controlado). `null`: nenhum. |
| `defaultValue` | `string \| null` | `null` | Item marcado no início (não controlado). Padrão: `null`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<ScrollRowPart, ScrollRowClassState>` | — | Classes por parte (`scrollRowParts`). Cada parte aceita texto ou função do estado (`ScrollRowClassState`): `{ item: ({ selected }) => (selected ? "font-medium" : undefined) }`. |
| `slotProps` | `SlotProps<ScrollRowSlotProps>` | — | Props das subpeças (`ScrollRowSlotProps`): `scrollButton` vai às duas setas (`variant`, `color`, `rounded`, `className`…). @example <ScrollRow label="Capas" slotProps={{ scrollButton: { variant: "flat", color: "primary" } }}>…</ScrollRow> |
| `slots` | `Slots<{ scrollButton: ScrollRowScrollButtonSlot; }>` | — | Conteúdo trocável por parte: `scrollButton` desenha cada seta (`ScrollRowScrollButtonSlot`), com `renderDefault` para embrulhar a do kit. Aplique o `className` recebido para manter a posição e o modo (`arrows`), e chame `scroll` no clique. A seta própria leva `tabIndex={-1}` (fica fora da ordem do Tab, como a do kit: o teclado rola pelo foco), `aria-label={label}` e `aria-controls={controls}`. @example slots={{ scrollButton: ({ side, label, controls, scroll, className, atEdge }) => <MinhaSeta lado={side} className={className} aria-label={label} aria-controls={controls} tabIndex={-1} aria-disabled={atEdge} onClick={scroll} /> }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(value: string) => void` | Chamado com o valor do item marcado pelo `select()` do item. |

#### Slots

- `slots.scrollButton`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ScrollRowScrollButtonSlot>`

#### Partes

- `className`
  - `data-overflow`: O conteúdo passa da largura visível.
  - `data-scroll-start`: Há itens escondidos antes do início.
  - `data-scroll-end`: Há itens escondidos depois do fim.
  - `data-dragging`: Arraste com o mouse em andamento.
- `classNames.viewport`
  - `data-scroll-start`: Há itens escondidos antes do início.
  - `data-scroll-end`: Há itens escondidos depois do fim.
- `classNames.list`
- `classNames.item`
  - `data-selected`: O item marcado (`value`).
  - `data-disabled`: Item que não se marca (`disabled` do `ScrollRowItem`).
- `classNames.scrollButton`
  - `data-side` (`"start" | "end"`): O lado da seta, no sentido da leitura.

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [ScrollRowArrows](https://geminexus.github.io/Reactify/api/tipos/ScrollRowArrows.md), [ScrollRowClassState](https://geminexus.github.io/Reactify/api/tipos/ScrollRowClassState.md), [ScrollRowPart](https://geminexus.github.io/Reactify/api/tipos/ScrollRowPart.md), [ScrollRowScrollButtonSlot](https://geminexus.github.io/Reactify/api/tipos/ScrollRowScrollButtonSlot.md), [ScrollRowSlotProps](https://geminexus.github.io/Reactify/api/tipos/ScrollRowSlotProps.md), [ScrollRowSnap](https://geminexus.github.io/Reactify/api/tipos/ScrollRowSnap.md), [ScrollRowStep](https://geminexus.github.io/Reactify/api/tipos/ScrollRowStep.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [SpaceToken](https://geminexus.github.io/Reactify/api/tipos/SpaceToken.md).

### ScrollRowItem

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` | `string` | — | Valor do item na seleção. Único na fileira. |
| `disabled` | `boolean \| string` | — | Não se marca; `string` é o motivo, repassado ao conteúdo: o `Button` ou o `Chip` de dentro o mostra com `disabled={disabled}`. `true` também tira o item das setas do teclado; com motivo, ele fica. |
| `children` (obrigatória) | `ReactNode \| ((state: ScrollRowItemState) => ReactNode)` | — | O conteúdo, ou uma função do estado (`selected`, `select`, `disabled`, `reveal`). |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ScrollRowItemState](https://geminexus.github.io/Reactify/api/tipos/ScrollRowItemState.md).

## Anatomia

- `className`: Raiz
- `classNames.viewport`: Área que rola
- `classNames.list`: Lista
- `classNames.item`: Item
- `classNames.scrollButton`: Seta

## Peças

### ScrollRowItem

Dá valor e estado a um item. Como filho direto da fileira, recebe `value` e `disabled` (o motivo em texto segue para o conteúdo), e o conteúdo é uma função de `selected`, `select`, `disabled` e `reveal`. Marcar é explícito, pelo `select()`: o clique num botão secundário do card não marca.

```tsx title="categorias.tsx"
import { useState } from "react";
import {
  Chip,
  Container,
  Image,
  List,
  ScrollRow,
  ScrollRowItem,
  useFormat,
} from "@geminexus/reactify";
import {
  ArmchairIcon,
  BackpackIcon,
  CookingPotIcon,
  LampIcon,
  LayoutGridIcon,
  ShirtIcon,
  SparklesIcon,
  ToyBrickIcon,
} from "lucide-react";

import { produtos } from "./produtos";

const categorias = [
  { id: "todas", nome: "Todas", icone: <LayoutGridIcon aria-hidden /> },
  { id: "cozinha", nome: "Cozinha", icone: <CookingPotIcon aria-hidden /> },
  { id: "decoracao", nome: "Decoração", icone: <SparklesIcon aria-hidden /> },
  { id: "iluminacao", nome: "Iluminação", icone: <LampIcon aria-hidden /> },
  { id: "acessorios", nome: "Acessórios", icone: <BackpackIcon aria-hidden /> },
  { id: "moveis", nome: "Móveis", icone: <ArmchairIcon aria-hidden /> },
  { id: "roupas", nome: "Roupa de cama e banho", icone: <ShirtIcon aria-hidden /> },
  // Sem produto no estoque: o item não se marca, e o chip mostra o motivo.
  {
    id: "brinquedos",
    nome: "Brinquedos",
    icone: <ToyBrickIcon aria-hidden />,
    esgotada: "Sem estoque até a próxima entrega",
  },
];

function CategoriasDaLoja() {
  const [categoria, setCategoria] = useState("todas");
  const { formatPlural, formatNumber } = useFormat();
  const filtrados =
    categoria === "todas"
      ? produtos
      : produtos.filter((produto) => produto.categoria === categoria);
  return (
    // O `Container` dá a calha da página (`--page-gutter`), que a sangria usa.
    <Container className="flex flex-col gap-3 py-6">
      <h2 className="text-title">Produtos</h2>
      <ScrollRow
        label="Categorias de produto"
        value={categoria}
        onValueChange={setCategoria}
        // A categoria marcada vai ao centro, também ao clicar.
        centerActive
        snap="center"
        // No celular, a fileira corre até a borda da tela.
        bleed={{ mobile: true }}
      >
        {categorias.map((c) => (
          <ScrollRowItem key={c.id} value={c.id} disabled={c.esgotada}>
            {({ selected, select, disabled }) => (
              <Chip
                selected={selected}
                // O motivo (texto) abre num tooltip; `true` só desabilita.
                disabled={disabled}
                prependIcon={c.icone}
                onClick={select}
              >
                {c.nome}
              </Chip>
            )}
          </ScrollRowItem>
        ))}
      </ScrollRow>
      <p className="text-meta text-muted-foreground tabular-nums">
        {formatPlural(filtrados.length, {
          0: "Nenhum produto nesta categoria",
          one: "# produto",
          other: "# produtos",
        })}
      </p>
      {filtrados.length > 0 && (
        <List
          label="Produtos da categoria"
          layout="media"
          divider="inset"
          items={filtrados}
          render={(produto) => ({
            id: produto.id,
            title: produto.nome,
            media: <Image src={produto.foto} alt="" aspect="square" rounded="sm" />,
            details: (
              <span className="tabular-nums">{formatNumber("currency", produto.preco)}</span>
            ),
          })}
        />
      )}
    </Container>
  );
}
```

```ts title="produtos.ts"
// No app, `foto` é a URL da foto do produto. Aqui as ilustrações vão
// embutidas em SVG (data URI), para o exemplo não depender de rede.
const ilustracao = (fundo: string, peca: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="${fundo}"/><ellipse cx="160" cy="200" rx="92" ry="10" fill="#0000001a"/>${peca}</svg>`,
  )}`;

export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  foto: string;
}

export const produtos: Produto[] = [
  {
    id: "caneca",
    nome: "Caneca de cerâmica 350 ml",
    categoria: "cozinha",
    preco: 39.9,
    foto: ilustracao(
      "#EDE6DC",
      '<path d="M190 96h16a28 28 0 0 1 0 56h-16" fill="none" stroke="#B0603F" stroke-width="12"/><path d="M110 76h84v100a18 18 0 0 1-18 18h-48a18 18 0 0 1-18-18z" fill="#C7775A"/>',
    ),
  },
  {
    id: "luminaria",
    nome: "Luminária de mesa articulada com cúpula de metal",
    categoria: "iluminacao",
    preco: 189,
    foto: ilustracao(
      "#E2E6EC",
      '<rect x="96" y="180" width="80" height="14" rx="7" fill="#3E4650"/><path d="M136 180 168 104 230 84" fill="none" stroke="#56606C" stroke-width="9" stroke-linecap="round"/><path d="M214 70h34l22 56h-78z" fill="#D2A64B"/>',
    ),
  },
  {
    id: "mochila",
    nome: "Mochila de lona",
    categoria: "acessorios",
    preco: 289,
    foto: ilustracao(
      "#DDE5DA",
      '<rect x="112" y="66" width="96" height="128" rx="24" fill="#5E7A55"/><rect x="128" y="124" width="64" height="44" rx="10" fill="#4C6645"/><path d="M136 66a24 24 0 0 1 48 0" fill="none" stroke="#4C6645" stroke-width="8"/>',
    ),
  },
  {
    id: "vaso",
    nome: "Vaso de barro",
    categoria: "decoracao",
    preco: 79.9,
    foto: ilustracao(
      "#F0E3D6",
      '<path d="M130 92h60l-8 100h-44z" fill="#B5643C"/><rect x="124" y="84" width="72" height="16" rx="4" fill="#9C5332"/><path d="M160 84c-6-26 10-44 30-52M160 84c4-22-14-36-30-40" fill="none" stroke="#5E7A55" stroke-width="7" stroke-linecap="round"/>',
    ),
  },
  {
    id: "garrafa",
    nome: "Garrafa térmica 1 litro",
    categoria: "cozinha",
    preco: 119,
    foto: ilustracao(
      "#DCE6EE",
      '<rect x="134" y="62" width="52" height="132" rx="20" fill="#3F6F8F"/><rect x="142" y="46" width="36" height="20" rx="6" fill="#2D536B"/>',
    ),
  },
  {
    id: "almofada",
    nome: "Almofada de linho 45 × 45 cm",
    categoria: "decoracao",
    preco: 69.9,
    foto: ilustracao(
      "#EEE8DF",
      '<rect x="96" y="80" width="128" height="104" rx="22" fill="#C9B79C"/><path d="M110 132h100" stroke="#B3A084" stroke-width="4" stroke-dasharray="8 8"/>',
    ),
  },
  {
    id: "relogio",
    nome: "Relógio de parede",
    categoria: "decoracao",
    preco: 149,
    foto: ilustracao(
      "#E6E4EE",
      '<circle cx="160" cy="124" r="64" fill="#FFFFFF" stroke="#4B4867" stroke-width="10"/><path d="M160 124V88M160 124l26 16" stroke="#4B4867" stroke-width="7" stroke-linecap="round"/>',
    ),
  },
  {
    id: "tabua",
    nome: "Tábua de corte em madeira",
    categoria: "cozinha",
    preco: 59.9,
    foto: ilustracao(
      "#ECE5D8",
      '<rect x="84" y="100" width="152" height="80" rx="16" fill="#B98A5A"/><circle cx="216" cy="140" r="8" fill="#ECE5D8"/>',
    ),
  },
];
```

[API do ScrollRowItem](https://geminexus.github.io/Reactify/api/ScrollRowItem.md)

## Guia

### Props

#### Capas com snap e sangria

Qualquer filho vira item: aqui, `Card`s de produto, que ficam da mesma altura. `itemWidth` dá a mesma largura a todos (token de espaço ou valor CSS, por breakpoint; padrão em `KitDefaults.ScrollRow`), e o card ocupa o item inteiro. `snap="start"` para o card alinhado ao soltar o gesto. Com `bleed={{ mobile: true }}`, abaixo de 768px (`md`) a fileira corre até a borda da tela (a calha `--page-gutter` da `Page` e do `Container`) e o primeiro card segue alinhado ao título. As setas aparecem só a partir de `md` e só com estouro; no celular, o gesto e o esmaecimento bastam.

```tsx title="capas.tsx"
import { Card, Container, Image, ScrollRow, useFormat } from "@geminexus/reactify";

import { produtos } from "./produtos";

function MaisVendidos() {
  const { formatNumber } = useFormat();
  return (
    <Container className="flex flex-col gap-3 py-6">
      <h2 className="text-title">Mais vendidos</h2>
      <ScrollRow
        label="Mais vendidos"
        // Ao soltar o gesto, o card para alinhado ao início.
        snap="start"
        gap="md"
        // Todos os cards da mesma largura: 176px no celular, 208px a partir de `md`.
        itemWidth={{ base: "44", md: "52" }}
        bleed={{ mobile: true }}
      >
        {produtos.map((produto) => (
          // Cada filho é um item; cards de alturas diferentes ficam iguais.
          <Card
            key={produto.id}
            href={`#produto-${produto.id}`}
            media={<Image src={produto.foto} alt="" aspect="photo" />}
            title={produto.nome}
            subtitle={
              <span className="tabular-nums">{formatNumber("currency", produto.preco)}</span>
            }
          />
        ))}
      </ScrollRow>
    </Container>
  );
}
```

```ts title="produtos.ts"
// No app, `foto` é a URL da foto do produto. Aqui as ilustrações vão
// embutidas em SVG (data URI), para o exemplo não depender de rede.
const ilustracao = (fundo: string, peca: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="${fundo}"/><ellipse cx="160" cy="200" rx="92" ry="10" fill="#0000001a"/>${peca}</svg>`,
  )}`;

export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  foto: string;
}

export const produtos: Produto[] = [
  {
    id: "caneca",
    nome: "Caneca de cerâmica 350 ml",
    categoria: "cozinha",
    preco: 39.9,
    foto: ilustracao(
      "#EDE6DC",
      '<path d="M190 96h16a28 28 0 0 1 0 56h-16" fill="none" stroke="#B0603F" stroke-width="12"/><path d="M110 76h84v100a18 18 0 0 1-18 18h-48a18 18 0 0 1-18-18z" fill="#C7775A"/>',
    ),
  },
  {
    id: "luminaria",
    nome: "Luminária de mesa articulada com cúpula de metal",
    categoria: "iluminacao",
    preco: 189,
    foto: ilustracao(
      "#E2E6EC",
      '<rect x="96" y="180" width="80" height="14" rx="7" fill="#3E4650"/><path d="M136 180 168 104 230 84" fill="none" stroke="#56606C" stroke-width="9" stroke-linecap="round"/><path d="M214 70h34l22 56h-78z" fill="#D2A64B"/>',
    ),
  },
  {
    id: "mochila",
    nome: "Mochila de lona",
    categoria: "acessorios",
    preco: 289,
    foto: ilustracao(
      "#DDE5DA",
      '<rect x="112" y="66" width="96" height="128" rx="24" fill="#5E7A55"/><rect x="128" y="124" width="64" height="44" rx="10" fill="#4C6645"/><path d="M136 66a24 24 0 0 1 48 0" fill="none" stroke="#4C6645" stroke-width="8"/>',
    ),
  },
  {
    id: "vaso",
    nome: "Vaso de barro",
    categoria: "decoracao",
    preco: 79.9,
    foto: ilustracao(
      "#F0E3D6",
      '<path d="M130 92h60l-8 100h-44z" fill="#B5643C"/><rect x="124" y="84" width="72" height="16" rx="4" fill="#9C5332"/><path d="M160 84c-6-26 10-44 30-52M160 84c4-22-14-36-30-40" fill="none" stroke="#5E7A55" stroke-width="7" stroke-linecap="round"/>',
    ),
  },
  {
    id: "garrafa",
    nome: "Garrafa térmica 1 litro",
    categoria: "cozinha",
    preco: 119,
    foto: ilustracao(
      "#DCE6EE",
      '<rect x="134" y="62" width="52" height="132" rx="20" fill="#3F6F8F"/><rect x="142" y="46" width="36" height="20" rx="6" fill="#2D536B"/>',
    ),
  },
  {
    id: "almofada",
    nome: "Almofada de linho 45 × 45 cm",
    categoria: "decoracao",
    preco: 69.9,
    foto: ilustracao(
      "#EEE8DF",
      '<rect x="96" y="80" width="128" height="104" rx="22" fill="#C9B79C"/><path d="M110 132h100" stroke="#B3A084" stroke-width="4" stroke-dasharray="8 8"/>',
    ),
  },
  {
    id: "relogio",
    nome: "Relógio de parede",
    categoria: "decoracao",
    preco: 149,
    foto: ilustracao(
      "#E6E4EE",
      '<circle cx="160" cy="124" r="64" fill="#FFFFFF" stroke="#4B4867" stroke-width="10"/><path d="M160 124V88M160 124l26 16" stroke="#4B4867" stroke-width="7" stroke-linecap="round"/>',
    ),
  },
  {
    id: "tabua",
    nome: "Tábua de corte em madeira",
    categoria: "cozinha",
    preco: 59.9,
    foto: ilustracao(
      "#ECE5D8",
      '<rect x="84" y="100" width="152" height="80" rx="16" fill="#B98A5A"/><circle cx="216" cy="140" r="8" fill="#ECE5D8"/>',
    ),
  },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Sem seleção, passa por cada controle dos itens; com seleção, uma parada só, no item marcado. |
| `←` `→` | Com seleção, vai de item em item (invertidas em RTL). |
| `Home` `End` | Com seleção, vai ao primeiro e ao último item. |

- A lista é um `ul` com o nome do `label`: o leitor de tela anuncia a contagem.
- O estado marcado é do controle de dentro: `selected` no `Chip` (`aria-pressed`) ou `aria-current` no link.
- As setas são botões com nome (`Itens anteriores`, `Próximos itens`) e `aria-controls`, fora da ordem do Tab: o teclado rola pelo foco.
- Itens sem nada focável (imagens, texto): a área que rola vira uma parada de Tab, e as setas do teclado a rolam.
- O link ativo (`aria-current`) entra à vista a cada render da fileira: a rota vem do `currentPath` do `KitProvider`.

## Quando usar e quando não usar

Use para uma fileira de itens que não cabe na largura e pode rolar: categorias, parceiros, produtos em destaque, links recentes.

- Para filtros que marcam vários e quebram de linha, use o **ChipGroup**.
- Para trocar o painel da tela, use as **Tabs**; para poucas opções de forma, o **ButtonToggle**.
- Para uma faixa própria que rola, com esmaecimento e passo, use o `useScrollRegion` de `helpers`.

## Veja também

- [ChipGroup](https://geminexus.github.io/Reactify/componentes/chip-group.md)
- [Tabs](https://geminexus.github.io/Reactify/componentes/tabs.md)
- [ButtonToggle](https://geminexus.github.io/Reactify/componentes/button-toggle.md)
