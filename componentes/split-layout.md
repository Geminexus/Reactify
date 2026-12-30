# SplitLayout

Conteúdo e uma lateral, lado a lado a partir de um breakpoint e empilhados abaixo dele, com um lado preso ao rolar e, se quiser, a divisa que redimensiona e recolhe a lateral.

```tsx
import { SplitLayout } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `aside` (obrigatória) | `ReactNode` | — | Coluna lateral: detalhes, metadados, resumo do pedido. |
| `asideLabel` | `string` | — | Nome acessível da coluna lateral ("Resumo do pedido"). |
| `asideWidth` | `string` | `"80"` | Largura da lateral. Dois formatos: - só número (`"80"`): token de espaçamento do tema (80 × `--spacing` = 20rem); - valor CSS (`"18rem"`, `"30%"`, `"var(--aside-w)"`, `"calc(...)"`): usado como veio. Qualquer outra coisa lança erro. Padrão: `"80"` (20rem). |
| `asideSide` | `SplitLayoutAsideSide` | `"end"` | Lado da lateral a partir do breakpoint `stackBelow`. `end` (padrão) a põe depois do conteúdo; `start`, antes. Só o visual muda: no DOM (ordem de leitura e do Tab) o conteúdo vem sempre primeiro, e empilhado ele fica antes da lateral. |
| `stackBelow` | `KitBreakpoint` | `"lg"` | Breakpoint a partir do qual as colunas ficam lado a lado; abaixo dele empilham (`sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px). Padrão: `lg`. O `sticky` e o `fill` só agem a partir dele. |
| `fill` | `boolean` | `false` | Ocupa a altura do contêiner (que precisa ter altura definida). A partir do breakpoint `stackBelow`, cada painel rola por conta própria e o `sticky` é ignorado; abaixo dele empilha e a página rola. Painel que rola por dentro entra na ordem do Tab, para rolar pelas setas. |
| `mainLabel` | `string` | — | Nome do conteúdo principal quando ele rola por dentro (preso com `sticky="start"` ou com `fill`): aí ele recebe o Tab e vira uma região com este nome. Padrão: a mensagem `splitLayoutMain` do kit ("Conteúdo principal"). |
| `sticky` | `SplitLayoutSticky` | — | Lado que acompanha a rolagem da página e fica à vista. `end` prende a lateral; `start`, o conteúdo. Vale só a partir do breakpoint `stackBelow` (`lg`, 1024px, por padrão): abaixo dele as colunas empilham e nada fica preso. Um lado preso mais alto que a vista (o `main` do `AppShell`, pela variável `--shell-main-height`; fora dele, a tela) rola por dentro; só então ele entra na ordem do Tab, para rolar pelo teclado (empilhado ou cabendo na tela, não para o Tab). |
| `stickyOffset` | `string` | — | Distância do topo da tela em que o lado preso para. Dois formatos: - só número (`"4"`, `"1.5"`): token de espaçamento do tema (4 × `--spacing`); - valor CSS (`"4rem"`, `"64px"`, `"var(--header-h)"`, `"calc(...)"`, `"env(...)"`): usado como veio; a função é uma chamada só, com os parênteses balanceados. Qualquer outra coisa lança erro. Padrão: 4 × `--spacing` somados à altura do cabeçalho preso da `Page` (`--page-header-height`, `0` fora dela ou sem `stickyHeader`): a lateral para abaixo dele, não por baixo. Um valor explícito é usado como veio, sem somar o cabeçalho. |
| `resizable` | `boolean` | `false` | Liga a alça entre os painéis: arrastar muda a largura da lateral. A alça é um separador focável (← e → mudam a largura, Home e End vão aos limites, duplo clique volta ao padrão) e só aparece com os painéis lado a lado (a partir do `stackBelow`); empilhado, não há o que redimensionar. A largura fica entre `asideMinSize` e `asideMaxSize`. Padrão: `false`. @example <SplitLayout resizable storageKey="pedidos-detalhe" aside={<OrderDetail />}>…</SplitLayout> |
| `asideSize` | `number` | — | A largura da lateral em px (controlada), com `resizable`. |
| `defaultAsideSize` | `number` | — | A largura inicial da lateral em px (não controlada), com `resizable`. Sem ela, vale o `asideWidth` até a pessoa arrastar. |
| `asideMinSize` | `number` | `200` | A menor largura da lateral ao redimensionar, em px. Padrão: `200`. |
| `asideMaxSize` | `number` | — | A maior largura da lateral ao redimensionar, em px. Padrão: 60% da largura do `SplitLayout`. |
| `collapsible` | `boolean` | `false` | A lateral abre e fecha: um botão na divisa a recolhe e a mostra de novo, e o conteúdo de dentro faz o mesmo pelo `useSplitLayout()`, sem estado no app. Recolhida, o conteúdo ocupa a largura toda. Só vale com os painéis lado a lado: empilhada, a lateral segue à vista. Padrão: `false`. |
| `collapsed` | `boolean` | — | Lateral recolhida (controlado), com `collapsible`. |
| `defaultCollapsed` | `boolean` | `false` | Começa recolhida (não controlado). Padrão: `false`. |
| `storageKey` | `string` | — | Lembra a largura e o recolhido entre visitas: o kit grava esta chave no `localStorage` e a lê ao montar (no modo não controlado). Sem `localStorage` (servidor, modo privado), não lembra. |
| `className` | `string` | — | Classes extras do contêiner das duas colunas. Para sobrescrever uma classe responsiva do kit (`lg:gap-8`), use o mesmo prefixo de breakpoint. |
| `classNames` | `ClassNames<SplitLayoutPart>` | — | Classes extras de cada parte: `main` (o conteúdo) e `aside` (a lateral). |
| `children` (obrigatória) | `ReactNode` | — | Conteúdo principal: antes da lateral no DOM e, empilhado, acima dela. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `breakpointsOf` | `"screen" \| "container"` | — | De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint). `"container"` (o padrão aqui) é a largura desta peça: o elemento ganha `@container`, e as variantes `@kit-md:` do conteúdo a consultam; `"screen"` faz o conteúdo seguir a tela, como fora dela. O `mobile` segue sempre a tela. O `hide` da própria peça segue o escopo de fora. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onAsideSizeChange` | `(size: number) => void` | Chamado com a largura nova da lateral, em px, a cada mudança. |
| `onCollapsedChange` | `(collapsed: boolean) => void` | Chamado quando a lateral é recolhida ou mostrada. |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-resizable`: Com a alça de redimensionar (`resizable`).
  - `data-resizing`: Arraste da alça em andamento.
  - `data-collapsed`: Lateral recolhida (`collapsible`).
- `classNames.main`
- `classNames.aside`
- `classNames.handle`
- `classNames.separator`
- `classNames.toggle`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitBreakpoint](https://geminexus.github.io/Reactify/api/tipos/KitBreakpoint.md), [SplitLayoutAsideSide](https://geminexus.github.io/Reactify/api/tipos/SplitLayoutAsideSide.md), [SplitLayoutPart](https://geminexus.github.io/Reactify/api/tipos/SplitLayoutPart.md), [SplitLayoutSticky](https://geminexus.github.io/Reactify/api/tipos/SplitLayoutSticky.md).

## Anatomia

- `className`: Raiz
- `classNames.main`: Conteúdo
- `classNames.aside`: Lateral
- `classNames.handle`: Divisa
- `classNames.separator`: Alça de redimensionar
- `classNames.toggle`: Botão de recolher

## Guia

### Props

#### Lado preso

`sticky="end"` prende a lateral enquanto o conteúdo rola; `sticky="start"` prende o conteúdo. Vale a partir do `stackBelow` (aqui `md`, 768px; o padrão é `lg`, 1024px): abaixo dele as colunas empilham, com a lateral depois do conteúdo, e nada fica preso. Role os itens.

```tsx title="pedido-com-resumo.tsx"
import { Button, Card, SplitLayout, useFormat } from "@geminexus/reactify";

import { pedido, subtotal } from "./pedido";

function Resumo() {
  const { formatNumber } = useFormat();
  return (
    <Card headingLevel={2} title="Resumo" density="compact">
      {/* Sem espaço entre as colunas: o fio do total corre inteiro; o `pe-4` separa. */}
      <dl className="m-0 grid grid-cols-[1fr_auto] gap-y-2 text-body">
        <dt className="pe-4 text-muted-foreground">{pedido.itens.length} produtos</dt>
        <dd className="m-0 text-end tabular-nums">{formatNumber("currency", subtotal)}</dd>
        <dt className="pe-4 text-muted-foreground">Frete</dt>
        <dd className="m-0 text-end tabular-nums">{formatNumber("currency", pedido.frete)}</dd>
        <dt className="border-t border-border pe-4 pt-2 font-semibold">Total</dt>
        <dd className="m-0 border-t border-border pt-2 text-end font-semibold tabular-nums">
          {formatNumber("currency", subtotal + pedido.frete)}
        </dd>
      </dl>
      <Button variant="flat" color="primary" block className="mt-4">
        Aprovar pedido
      </Button>
    </Card>
  );
}

function PedidoComResumo() {
  const { formatNumber } = useFormat();
  return (
    // Quem rola é este contêiner (no app, o `main` do `AppShell`).
    <div
      role="region"
      tabIndex={0}
      aria-label={`Pedido ${pedido.codigo}`}
      className="h-full overflow-y-auto p-4 focus-visible:focus-outline-inset"
    >
      <SplitLayout sticky="end" stackBelow="md" asideLabel="Resumo do pedido" aside={<Resumo />}>
        <Card variant="plain" headingLevel={2} title={`Itens do pedido ${pedido.codigo}`}>
          <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {pedido.itens.map((item) => (
              <li key={item.sku} className="flex items-baseline justify-between gap-4 py-4">
                <span className="min-w-0 text-body">
                  {item.produto}
                  <span className="ms-2 text-meta whitespace-nowrap text-muted-foreground tabular-nums">
                    × {item.quantidade}
                  </span>
                </span>
                <span className="shrink-0 tabular-nums">
                  {formatNumber("currency", item.quantidade * item.preco)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </SplitLayout>
    </div>
  );
}
```

```ts title="pedido.ts"
export interface ItemDoPedido {
  sku: string;
  produto: string;
  quantidade: number;
  /** Preço unitário, na moeda do provider. */
  preco: number;
}

export const pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  frete: 39.9,
  itens: [
    { sku: "ARZ-5KG", produto: "Arroz tipo 1, 5 kg", quantidade: 20, preco: 27.9 },
    { sku: "FEJ-1KG", produto: "Feijão carioca, 1 kg", quantidade: 30, preco: 8.49 },
    { sku: "OLE-900", produto: "Óleo de soja, 900 ml", quantidade: 24, preco: 7.99 },
    { sku: "CAF-500", produto: "Café torrado e moído, 500 g", quantidade: 12, preco: 18.5 },
    { sku: "ACU-1KG", produto: "Açúcar cristal, 1 kg", quantidade: 25, preco: 4.79 },
    { sku: "MAC-500", produto: "Macarrão espaguete, 500 g", quantidade: 40, preco: 4.29 },
    { sku: "FAR-1KG", produto: "Farinha de trigo, 1 kg", quantidade: 18, preco: 5.39 },
    { sku: "LEI-1L", produto: "Leite integral, 1 l", quantidade: 48, preco: 5.49 },
    { sku: "MOL-340", produto: "Molho de tomate, 340 g", quantidade: 36, preco: 2.99 },
    { sku: "SAL-1KG", produto: "Sal refinado, 1 kg", quantidade: 10, preco: 2.49 },
    { sku: "BIS-200", produto: "Biscoito cream cracker, 200 g", quantidade: 30, preco: 4.19 },
    { sku: "DET-500", produto: "Detergente neutro, 500 ml", quantidade: 24, preco: 2.89 },
  ] satisfies ItemDoPedido[],
};

/** Soma dos itens (quantidade × preço), sem o frete. */
export const subtotal = pedido.itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
```

#### Escopo do painel

Cada painel é contêiner de breakpoint: a `Row`, a `Stack` e o `hide` de dentro seguem a largura do painel, não a da tela. Os cartões só ficam dois por linha quando o conteúdo passa de 768px (`md`), e as métricas da lateral de 320px seguem empilhadas. Troque para "da tela" (`breakpointsOf="screen"`) e veja tudo se espremer.

```tsx title="escopo-do-painel.tsx"
import {
  Button,
  ButtonToggle,
  Card,
  Col,
  Metric,
  Row,
  SplitLayout,
  Stack,
  useFormat,
} from "@geminexus/reactify";
import { useState } from "react";

const produtos = [
  { sku: "CAF-500", nome: "Café torrado e moído, 500 g", preco: 18.5, estoque: 46 },
  { sku: "ARZ-5KG", nome: "Arroz tipo 1, 5 kg", preco: 27.9, estoque: 120 },
  { sku: "LEI-1L", nome: "Leite integral, 1 l", preco: 5.49, estoque: 210 },
  { sku: "QJO-500", nome: "Queijo muçarela fatiado, 500 g", preco: 32.9, estoque: 17 },
];

type Escopo = "container" | "screen";

function EscopoDoPainel() {
  const { formatNumber } = useFormat();
  const [escopo, setEscopo] = useState<Escopo>("container");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Breakpoints do conteúdo"
        mandatory
        value={[escopo]}
        onValueChange={([valor]) => valor && setEscopo(valor as Escopo)}
        items={[
          { value: "container", label: "do painel" },
          { value: "screen", label: "da tela" },
        ]}
      />
      <SplitLayout
        breakpointsOf={escopo}
        stackBelow="md"
        asideLabel="Estoque"
        aside={
          <Card headingLevel={2} title="Estoque" density="compact">
            {/* No painel de 320px, `md` nunca chega: as métricas ficam empilhadas. */}
            <Stack direction={{ base: "vertical", md: "horizontal" }} gap="md">
              <Metric label="Produtos ativos" value={4} />
              <Metric label="Valor em estoque" value={7381.6} format="currency" />
            </Stack>
            <Button block className="mt-4">
              Pedir reposição
            </Button>
          </Card>
        }
      >
        {/* Dois cartões por linha quando o painel (ou a tela) passa de 768px (`md`). */}
        <Row gap="md">
          {produtos.map((produto) => (
            <Col key={produto.sku} cols={12} md={6}>
              <Card title={produto.nome} className="h-full">
                <p className="m-0 flex justify-between gap-2 text-body">
                  <span className="font-semibold tabular-nums">
                    {formatNumber("currency", produto.preco)}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {produto.estoque} em estoque
                  </span>
                </p>
              </Card>
            </Col>
          ))}
        </Row>
      </SplitLayout>
    </div>
  );
}
```

#### Lateral à esquerda

`asideSide="start"` põe a lateral antes do conteúdo só no visual: no código, na leitura e no Tab, o conteúdo vem primeiro. `asideWidth` aceita um token de espaço (`"64"`, 16rem) ou um valor CSS (`"30%"`), e `stackBelow="md"` deixa lado a lado já a partir de 768px.

```tsx title="filtros-a-esquerda.tsx"
import { Card, CheckboxField, Chip, RadioField, SplitLayout, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const cores = { "Em rota": "progress", Atrasada: "warning", Entregue: "success" } as const;

interface Entrega {
  codigo: string;
  cliente: string;
  cidade: string;
  situacao: keyof typeof cores;
  valor: number;
}

const entregas: Entrega[] = [
  {
    codigo: "E-2041",
    cliente: "Mercado Bom Preço",
    cidade: "Goiânia",
    situacao: "Em rota",
    valor: 1284.9,
  },
  {
    codigo: "E-2045",
    cliente: "Padaria Estrela",
    cidade: "Anápolis",
    situacao: "Atrasada",
    valor: 412.9,
  },
  {
    codigo: "E-2047",
    cliente: "Farmácia Vida",
    cidade: "Goiânia",
    situacao: "Entregue",
    valor: 780.5,
  },
  {
    codigo: "E-2052",
    cliente: "Oficina Rocha",
    cidade: "Anápolis",
    situacao: "Atrasada",
    valor: 1290,
  },
  {
    codigo: "E-2058",
    cliente: "Hortifrúti Central",
    cidade: "Goiânia",
    situacao: "Em rota",
    valor: 356.2,
  },
];

function FiltrosAEsquerda() {
  const { formatNumber } = useFormat();
  const [situacoes, setSituacoes] = useState<string[]>(["Em rota", "Atrasada"]);
  const [cidade, setCidade] = useState<string | undefined>("todas");
  const visiveis = entregas.filter(
    (entrega) =>
      situacoes.includes(entrega.situacao) && (cidade === "todas" || entrega.cidade === cidade),
  );
  return (
    <SplitLayout
      asideSide="start"
      asideWidth="64"
      stackBelow="md"
      asideLabel="Filtros"
      aside={
        <Card headingLevel={2} title="Filtros" density="compact">
          <div className="flex flex-col gap-4">
            <CheckboxField
              label="Situação"
              options={Object.keys(cores).map((valor) => ({ value: valor, label: valor }))}
              value={situacoes}
              onChange={(valor: string[]) => setSituacoes(valor)}
            />
            <RadioField
              label="Cidade"
              options={[
                { value: "todas", label: "Todas" },
                { value: "Goiânia", label: "Goiânia" },
                { value: "Anápolis", label: "Anápolis" },
              ]}
              value={cidade}
              onChange={(valor) => setCidade(valor ?? "todas")}
            />
          </div>
        </Card>
      }
    >
      <Card variant="plain" headingLevel={2} title={`${visiveis.length} entregas`}>
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {visiveis.map((entrega) => (
            <li key={entrega.codigo} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="font-mono text-meta">{entrega.codigo}</span>
              <span className="min-w-0 flex-1 text-body">
                {entrega.cliente}
                <span className="block text-meta text-muted-foreground">{entrega.cidade}</span>
              </span>
              <Chip variant="tonal" color={cores[entrega.situacao]} density="compact">
                {entrega.situacao}
              </Chip>
              <span className="tabular-nums">{formatNumber("currency", entrega.valor)}</span>
            </li>
          ))}
        </ul>
        {visiveis.length === 0 && (
          <p className="m-0 py-6 text-center text-body text-muted-foreground">
            Nenhuma entrega com esses filtros.
          </p>
        )}
      </Card>
    </SplitLayout>
  );
}
```

#### Redimensionar a lateral

`resizable` põe uma alça entre os painéis: arrastar muda a largura da lateral, entre `asideMinSize` (padrão 200px) e `asideMaxSize` (padrão 60% do layout). A alça é um separador focável: ← e → mudam a largura de 16 em 16px (64 com Shift), Home e End vão aos limites, e o duplo clique volta ao padrão. `defaultAsideSize` é a largura inicial em px (ou `asideSize` com `onAsideSizeChange`, controlada), e `storageKey` lembra a escolha no `localStorage`. A alça só existe com os painéis lado a lado: empilhado, some. Arraste a divisa ou escolha um pedido.

```tsx title="lista-e-detalhe.tsx"
import { Card, Chip, DescriptionList, SplitLayout, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const orders = [
  { id: "PED-1042", customer: "Mercado Bom Preço", city: "Goiânia, GO", total: 1304.8, items: 6 },
  { id: "PED-1043", customer: "Padaria Estrela", city: "Anápolis, GO", total: 412.9, items: 3 },
  { id: "PED-1044", customer: "Farmácia Vida", city: "Goiânia, GO", total: 780.5, items: 9 },
  { id: "PED-1045", customer: "Hortifrúti Central", city: "Trindade, GO", total: 356.2, items: 4 },
];

function OrdersWithDetail() {
  const { formatNumber } = useFormat();
  const [selectedId, setSelectedId] = useState(orders[0].id);
  const selected = orders.find((order) => order.id === selectedId) ?? orders[0];
  return (
    // `resizable`: a divisa entre a lista e o detalhe arrasta (e anda pelas
    // setas, com o foco nela). `storageKey` lembra a largura na próxima visita.
    <SplitLayout
      resizable
      storageKey="docs-pedidos-detalhe"
      stackBelow="md"
      defaultAsideSize={320}
      asideMinSize={240}
      asideMaxSize={480}
      asideLabel={`Detalhe do pedido ${selected.id}`}
      aside={
        <Card headingLevel={2} title={selected.id} subtitle={selected.customer}>
          <DescriptionList
            layout="stacked"
            items={[
              { label: "Cidade", value: selected.city },
              { label: "Itens", value: formatNumber("integer", selected.items) },
              { label: "Total", value: formatNumber("currency", selected.total) },
            ]}
          />
        </Card>
      }
    >
      <Card variant="plain" headingLevel={2} title="Pedidos de hoje">
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {orders.map((order) => (
            <li key={order.id}>
              <button
                type="button"
                aria-pressed={order.id === selectedId}
                onClick={() => setSelectedId(order.id)}
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 rounded-sm py-3 text-start focus-visible:focus-outline aria-pressed:font-semibold"
              >
                <span className="font-mono text-meta">{order.id}</span>
                <span className="min-w-0 flex-1 text-body">{order.customer}</span>
                {order.id === selectedId && (
                  <Chip variant="tonal" color="primary" density="compact">
                    Aberto ao lado
                  </Chip>
                )}
                <span className="tabular-nums">{formatNumber("currency", order.total)}</span>
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </SplitLayout>
  );
}
```

#### Lateral que recolhe

`collapsible` põe na divisa um botão que recolhe e mostra a lateral; recolhida, o conteúdo ocupa a largura toda. O conteúdo de dentro faz o mesmo pelo `useSplitLayout()` (`collapsed`, `toggle`, `setCollapsed`), sem estado no app; `collapsed` e `onCollapsedChange` controlam de fora, e o `storageKey` lembra. Empilhada (abaixo do `stackBelow`), a lateral segue sempre à vista.

```tsx title="filtros-que-recolhem.tsx"
import {
  Button,
  Card,
  CheckboxField,
  Chip,
  SplitLayout,
  useSplitLayout,
} from "@geminexus/reactify";
import { SlidersHorizontalIcon } from "lucide-react";
import { useState } from "react";

const statuses = ["Em rota", "Atrasada", "Entregue"];

const deliveries = [
  { id: "E-2041", customer: "Mercado Bom Preço", status: "Em rota" },
  { id: "E-2045", customer: "Padaria Estrela", status: "Atrasada" },
  { id: "E-2047", customer: "Farmácia Vida", status: "Entregue" },
  { id: "E-2052", customer: "Oficina Rocha", status: "Atrasada" },
];

// O botão vive no conteúdo e fala com o `SplitLayout` em volta: nenhum
// estado de "aberto" no app.
function FiltersToggle() {
  const split = useSplitLayout();
  return (
    <Button
      variant="outlined"
      size="sm"
      prependIcon={<SlidersHorizontalIcon aria-hidden />}
      aria-expanded={!split?.collapsed}
      onClick={split?.toggle}
    >
      {split?.collapsed ? "Mostrar filtros" : "Esconder filtros"}
    </Button>
  );
}

function DeliveriesWithFilters() {
  const [shown, setShown] = useState<string[]>(statuses);
  const visible = deliveries.filter((delivery) => shown.includes(delivery.status));
  return (
    // `collapsible`: a lateral recolhe pelo botão da divisa ou pelo botão do
    // conteúdo, e a lista ganha a largura toda.
    <SplitLayout
      collapsible
      asideSide="start"
      asideWidth="64"
      stackBelow="md"
      asideLabel="Filtros"
      aside={
        <Card headingLevel={2} title="Filtros" density="compact">
          <CheckboxField
            label="Situação"
            options={statuses.map((status) => ({ value: status, label: status }))}
            value={shown}
            onChange={(value: string[]) => setShown(value)}
          />
        </Card>
      }
    >
      <Card
        variant="plain"
        headingLevel={2}
        title={`${visible.length} entregas`}
        headerActions={<FiltersToggle />}
      >
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {visible.map((delivery) => (
            <li key={delivery.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="font-mono text-meta">{delivery.id}</span>
              <span className="min-w-0 flex-1 text-body">{delivery.customer}</span>
              <Chip variant="tonal" density="compact">
                {delivery.status}
              </Chip>
            </li>
          ))}
        </ul>
      </Card>
    </SplitLayout>
  );
}
```

#### Preencher a altura

`fill` ocupa a altura do pai e, a partir do `stackBelow` (aqui `md`, 768px), cada painel rola sozinho: rolar o histórico não move os itens. Abaixo dele, empilha e quem rola é a página.

```tsx title="historico-da-fatura.tsx"
import { Card, SplitLayout, useFormat } from "@geminexus/reactify";

import { pedido } from "./pedido";

const eventos = [
  "Fatura criada a partir do pedido 4F2A9C",
  "Itens conferidos pelo depósito",
  "Desconto de 5% aplicado",
  "Enviada para aprovação",
  "Aprovada pelo financeiro",
  "Enviada ao cliente por e-mail",
  "Cliente abriu o e-mail",
  "Boleto gerado",
  "Cliente pediu a segunda via",
  "Segunda via enviada",
  "Lembrete de vencimento enviado",
  "Pagamento em processamento",
];

function HistoricoDaFatura() {
  const { formatDate, formatNumber } = useFormat();
  return (
    // `fill` ocupa a altura do pai: aqui, a altura da tela do exemplo.
    <div className="h-full p-4">
      <SplitLayout
        fill
        stackBelow="md"
        asideWidth="96"
        mainLabel="Itens da fatura"
        asideLabel="Histórico da fatura"
        aside={
          <Card variant="plain" headingLevel={2} title="Histórico">
            <ol className="m-0 flex list-none flex-col divide-y divide-border p-0">
              {eventos.map((evento, indice) => (
                <li key={evento} className="flex flex-col gap-0.5 py-3 text-body">
                  {evento}
                  <span className="text-meta text-muted-foreground tabular-nums">
                    {formatDate(`2026-03-${String(indice + 1).padStart(2, "0")}T10:00:00`, "date")}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        }
      >
        <Card variant="plain" headingLevel={2} title="Fatura FT-2026-0318">
          <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {pedido.itens.map((item) => (
              <li key={item.sku} className="flex items-baseline justify-between gap-4 py-3">
                <span className="min-w-0 text-body">{item.produto}</span>
                <span className="shrink-0 tabular-nums">
                  {formatNumber("currency", item.quantidade * item.preco)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </SplitLayout>
    </div>
  );
}
```

```ts title="pedido.ts"
export interface ItemDoPedido {
  sku: string;
  produto: string;
  quantidade: number;
  /** Preço unitário, na moeda do provider. */
  preco: number;
}

export const pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  frete: 39.9,
  itens: [
    { sku: "ARZ-5KG", produto: "Arroz tipo 1, 5 kg", quantidade: 20, preco: 27.9 },
    { sku: "FEJ-1KG", produto: "Feijão carioca, 1 kg", quantidade: 30, preco: 8.49 },
    { sku: "OLE-900", produto: "Óleo de soja, 900 ml", quantidade: 24, preco: 7.99 },
    { sku: "CAF-500", produto: "Café torrado e moído, 500 g", quantidade: 12, preco: 18.5 },
    { sku: "ACU-1KG", produto: "Açúcar cristal, 1 kg", quantidade: 25, preco: 4.79 },
    { sku: "MAC-500", produto: "Macarrão espaguete, 500 g", quantidade: 40, preco: 4.29 },
    { sku: "FAR-1KG", produto: "Farinha de trigo, 1 kg", quantidade: 18, preco: 5.39 },
    { sku: "LEI-1L", produto: "Leite integral, 1 l", quantidade: 48, preco: 5.49 },
    { sku: "MOL-340", produto: "Molho de tomate, 340 g", quantidade: 36, preco: 2.99 },
    { sku: "SAL-1KG", produto: "Sal refinado, 1 kg", quantidade: 10, preco: 2.49 },
    { sku: "BIS-200", produto: "Biscoito cream cracker, 200 g", quantidade: 30, preco: 4.19 },
    { sku: "DET-500", produto: "Detergente neutro, 500 ml", quantidade: 24, preco: 2.89 },
  ] satisfies ItemDoPedido[],
};

/** Soma dos itens (quantidade × preço), sem o frete. */
export const subtotal = pedido.itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Para no painel que rola por dentro (preso e mais alto que a vista, ou com `fill`), para rolar pelas setas. |
| `↑` `↓` | Rolam o painel focado. |
| `←` `→` | Na alça (`resizable`), mudam a largura da lateral de 16 em 16px; com Shift, de 64 em 64. |
| `Home` `End` | Na alça, levam a lateral à menor e à maior largura. |
| `Enter` | Na alça, recolhe a lateral (com `collapsible`). |

- A lateral é um `aside` (região complementar) com o nome de `asideLabel`; dê um nome que diga o que ela tem ("Resumo do pedido").
- O conteúdo vem sempre antes da lateral no código: com `asideSide="start"`, só a posição na tela muda.
- O conteúdo que rola por dentro vira uma região com o nome de `mainLabel` (padrão: "Conteúdo principal").
- A alça é um separador com valor (`aria-valuenow`, `min` e `max` em px) e nome (“Redimensionar a lateral”), ligado à lateral; no toque, o alvo tem 44px.
- O botão da divisa diz o que faz (“Recolher a lateral”, “Mostrar a lateral”) e o estado (`aria-expanded`); a lateral recolhida sai da leitura e do Tab.

## Quando usar e quando não usar

Use para o detalhe de um registro com o resumo ao lado (pedido, cliente, fatura) ou para resultados com filtros à vista.

- Para colunas da mesma importância, prefira a **Row** com **Col**.
- Para um painel que abre por cima, use a **Drawer**.

## Veja também

- [Row](https://geminexus.github.io/Reactify/componentes/row.md)
- [Page](https://geminexus.github.io/Reactify/componentes/page.md)
- [Drawer](https://geminexus.github.io/Reactify/componentes/drawer.md)
