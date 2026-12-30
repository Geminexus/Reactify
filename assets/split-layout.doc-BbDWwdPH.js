import{n as e,t}from"./split-layout-BNw4hEAI.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`import {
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

export default function EscopoDoPainel() {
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
            {/* No painel de 320px, \`md\` nunca chega: as métricas ficam empilhadas. */}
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
        {/* Dois cartões por linha quando o painel (ou a tela) passa de 768px (\`md\`). */}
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
`,o=`import { Card, CheckboxField, Chip, RadioField, SplitLayout, useFormat } from "@geminexus/reactify";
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

export default function FiltrosAEsquerda() {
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
      <Card variant="plain" headingLevel={2} title={\`\${visiveis.length} entregas\`}>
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
`,s=`import {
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

// O botão vive no conteúdo e fala com o \`SplitLayout\` em volta: nenhum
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

export default function DeliveriesWithFilters() {
  const [shown, setShown] = useState<string[]>(statuses);
  const visible = deliveries.filter((delivery) => shown.includes(delivery.status));
  return (
    // \`collapsible\`: a lateral recolhe pelo botão da divisa ou pelo botão do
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
        title={\`\${visible.length} entregas\`}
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
`,c=`import { Card, SplitLayout, useFormat } from "@geminexus/reactify";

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

export default function HistoricoDaFatura() {
  const { formatDate, formatNumber } = useFormat();
  return (
    // \`fill\` ocupa a altura do pai: aqui, a altura da tela do exemplo.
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
                    {formatDate(\`2026-03-\${String(indice + 1).padStart(2, "0")}T10:00:00\`, "date")}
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
`,l=`import { Card, Chip, DescriptionList, SplitLayout, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const orders = [
  { id: "PED-1042", customer: "Mercado Bom Preço", city: "Goiânia, GO", total: 1304.8, items: 6 },
  { id: "PED-1043", customer: "Padaria Estrela", city: "Anápolis, GO", total: 412.9, items: 3 },
  { id: "PED-1044", customer: "Farmácia Vida", city: "Goiânia, GO", total: 780.5, items: 9 },
  { id: "PED-1045", customer: "Hortifrúti Central", city: "Trindade, GO", total: 356.2, items: 4 },
];

export default function OrdersWithDetail() {
  const { formatNumber } = useFormat();
  const [selectedId, setSelectedId] = useState(orders[0].id);
  const selected = orders.find((order) => order.id === selectedId) ?? orders[0];
  return (
    // \`resizable\`: a divisa entre a lista e o detalhe arrasta (e anda pelas
    // setas, com o foco nela). \`storageKey\` lembra a largura na próxima visita.
    <SplitLayout
      resizable
      storageKey="docs-pedidos-detalhe"
      stackBelow="md"
      defaultAsideSize={320}
      asideMinSize={240}
      asideMaxSize={480}
      asideLabel={\`Detalhe do pedido \${selected.id}\`}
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
`,u=`export interface ItemDoPedido {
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
`,d=`import { Button, Card, SplitLayout, useFormat } from "@geminexus/reactify";

import { pedido, subtotal } from "./pedido";

function Resumo() {
  const { formatNumber } = useFormat();
  return (
    <Card headingLevel={2} title="Resumo" density="compact">
      {/* Sem espaço entre as colunas: o fio do total corre inteiro; o \`pe-4\` separa. */}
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

export default function PedidoComResumo() {
  const { formatNumber } = useFormat();
  return (
    // Quem rola é este contêiner (no app, o \`main\` do \`AppShell\`).
    <div
      role="region"
      tabIndex={0}
      aria-label={\`Pedido \${pedido.codigo}\`}
      className="h-full overflow-y-auto p-4 focus-visible:focus-outline-inset"
    >
      <SplitLayout sticky="end" stackBelow="md" asideLabel="Resumo do pedido" aside={<Resumo />}>
        <Card variant="plain" headingLevel={2} title={\`Itens do pedido \${pedido.codigo}\`}>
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
`,f=i();function p(){return(0,f.jsxs)(`div`,{className:`flex flex-col gap-2 rounded-md border border-border bg-card p-3 text-ui`,children:[(0,f.jsx)(`span`,{className:`font-semibold`,children:`Itens do pedido 4F2A9C`}),(0,f.jsx)(`span`,{className:`text-muted-foreground`,children:`Arroz tipo 1, 5 kg × 20`}),(0,f.jsx)(`span`,{className:`text-muted-foreground`,children:`Café torrado e moído, 500 g × 12`}),(0,f.jsx)(`span`,{className:`text-muted-foreground`,children:`Leite integral, 1 l × 48`})]})}function m(){return(0,f.jsxs)(`div`,{className:`flex flex-col gap-1 rounded-md border border-border bg-card p-3 text-ui`,children:[(0,f.jsx)(`span`,{className:`font-semibold`,children:`Resumo`}),(0,f.jsx)(`span`,{className:`text-muted-foreground tabular-nums`,children:`Total R$ 1.304,80`})]})}function h(e){return(0,f.jsx)(t,{...e,asideLabel:`Resumo do pedido`,aside:(0,f.jsx)(m,{}),children:(0,f.jsx)(p,{})})}var g=r({name:`SplitLayout`,slug:`split-layout`,category:`casca`,summary:`Conteúdo e uma lateral, lado a lado a partir de um breakpoint e empilhados abaixo dele, com um lado preso ao rolar e, se quiser, a divisa que redimensiona e recolhe a lateral.`,thumbnail:(0,f.jsx)(t,{stackBelow:`sm`,asideWidth:`48`,asideLabel:`Resumo do pedido`,aside:(0,f.jsx)(m,{}),className:`w-[32rem]`,children:(0,f.jsx)(p,{})}),thumbnailScale:.45,usage:{component:h,children:`<ItensDoPedido />`,codeProps:{aside:`<ResumoDoPedido />`,asideLabel:`"Resumo do pedido"`},controls:[{prop:`asideSide`,kind:`segment`,options:[`end`,`start`]},{prop:`asideWidth`,kind:`segment`,options:[`64`,`80`,`30%`],initial:`64`},{prop:`stackBelow`,kind:`segment`,options:[`sm`,`md`,`lg`,`xl`],initial:`sm`},{prop:`resizable`,kind:`switch`},{prop:`collapsible`,kind:`switch`}]},api:[`SplitLayout`],anatomy:{parts:e,labels:{main:`Conteúdo`,aside:`Lateral`,handle:`Divisa`,separator:`Alça de redimensionar`,toggle:`Botão de recolher`},render:e=>(0,f.jsx)(t,{classNames:e,stackBelow:`sm`,resizable:!0,collapsible:!0,asideWidth:`48`,asideLabel:`Resumo do pedido`,aside:(0,f.jsx)(m,{}),className:`w-[32rem] max-w-full`,children:(0,f.jsx)(p,{})})},guide:{props:[{title:`Lado preso`,text:'`sticky="end"` prende a lateral enquanto o conteúdo rola; `sticky="start"` prende o conteúdo. Vale a partir do `stackBelow` (aqui `md`, 768px; o padrão é `lg`, 1024px): abaixo dele as colunas empilham, com a lateral depois do conteúdo, e nada fica preso. Role os itens.',example:n(`split-layout-pedido-com-resumo`,{"pedido-com-resumo.tsx":d,"pedido.ts":u},`app`)},{title:`Escopo do painel`,text:'Cada painel é contêiner de breakpoint: a `Row`, a `Stack` e o `hide` de dentro seguem a largura do painel, não a da tela. Os cartões só ficam dois por linha quando o conteúdo passa de 768px (`md`), e as métricas da lateral de 320px seguem empilhadas. Troque para "da tela" (`breakpointsOf="screen"`) e veja tudo se espremer.',example:n(`split-layout-escopo-do-painel`,{"escopo-do-painel.tsx":a},`wide`)},{title:`Lateral à esquerda`,text:'`asideSide="start"` põe a lateral antes do conteúdo só no visual: no código, na leitura e no Tab, o conteúdo vem primeiro. `asideWidth` aceita um token de espaço (`"64"`, 16rem) ou um valor CSS (`"30%"`), e `stackBelow="md"` deixa lado a lado já a partir de 768px.',example:n(`split-layout-filtros-a-esquerda`,{"filtros-a-esquerda.tsx":o},`wide`)},{title:`Redimensionar a lateral`,text:"`resizable` põe uma alça entre os painéis: arrastar muda a largura da lateral, entre `asideMinSize` (padrão 200px) e `asideMaxSize` (padrão 60% do layout). A alça é um separador focável: ← e → mudam a largura de 16 em 16px (64 com Shift), Home e End vão aos limites, e o duplo clique volta ao padrão. `defaultAsideSize` é a largura inicial em px (ou `asideSize` com `onAsideSizeChange`, controlada), e `storageKey` lembra a escolha no `localStorage`. A alça só existe com os painéis lado a lado: empilhado, some. Arraste a divisa ou escolha um pedido.",example:n(`split-layout-lista-e-detalhe`,{"lista-e-detalhe.tsx":l},`wide`)},{title:`Lateral que recolhe`,text:"`collapsible` põe na divisa um botão que recolhe e mostra a lateral; recolhida, o conteúdo ocupa a largura toda. O conteúdo de dentro faz o mesmo pelo `useSplitLayout()` (`collapsed`, `toggle`, `setCollapsed`), sem estado no app; `collapsed` e `onCollapsedChange` controlam de fora, e o `storageKey` lembra. Empilhada (abaixo do `stackBelow`), a lateral segue sempre à vista.",example:n(`split-layout-filtros-que-recolhem`,{"filtros-que-recolhem.tsx":s},`wide`)},{title:`Preencher a altura`,text:"`fill` ocupa a altura do pai e, a partir do `stackBelow` (aqui `md`, 768px), cada painel rola sozinho: rolar o histórico não move os itens. Abaixo dele, empilha e quem rola é a página.",example:n(`split-layout-historico-da-fatura`,{"historico-da-fatura.tsx":c,"pedido.ts":u},`app`)}],examples:[]},a11y:{keys:[{keys:[`Tab`],action:"Para no painel que rola por dentro (preso e mais alto que a vista, ou com `fill`), para rolar pelas setas."},{keys:[`↑`,`↓`],action:`Rolam o painel focado.`},{keys:[`←`,`→`],action:"Na alça (`resizable`), mudam a largura da lateral de 16 em 16px; com Shift, de 64 em 64."},{keys:[`Home`,`End`],action:`Na alça, levam a lateral à menor e à maior largura.`},{keys:[`Enter`],action:"Na alça, recolhe a lateral (com `collapsible`)."}],notes:['A lateral é um `aside` (região complementar) com o nome de `asideLabel`; dê um nome que diga o que ela tem ("Resumo do pedido").','O conteúdo vem sempre antes da lateral no código: com `asideSide="start"`, só a posição na tela muda.','O conteúdo que rola por dentro vira uma região com o nome de `mainLabel` (padrão: "Conteúdo principal").',"A alça é um separador com valor (`aria-valuenow`, `min` e `max` em px) e nome (“Redimensionar a lateral”), ligado à lateral; no toque, o alvo tem 44px.","O botão da divisa diz o que faz (“Recolher a lateral”, “Mostrar a lateral”) e o estado (`aria-expanded`); a lateral recolhida sai da leitura e do Tab."]},related:[`Row`,`Page`,`Drawer`],whenToUse:`Use para o detalhe de um registro com o resumo ao lado (pedido, cliente, fatura) ou para resultados com filtros à vista.

- Para colunas da mesma importância, prefira a **Row** com **Col**.
- Para um painel que abre por cima, use a **Drawer**.`});export{g as default};