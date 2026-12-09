import{n as e,t}from"./split-layout-CwlR884e.js";import{r as n,t as r}from"./define-144l1Jj-.js";import{bn as i}from"./base-ui-D1DvZW_E.js";var a=`import {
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
`,s=`import { Card, SplitLayout, useFormat } from "@geminexus/reactify";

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
`,c=`export interface ItemDoPedido {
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
`,l=`import { Button, Card, SplitLayout, useFormat } from "@geminexus/reactify";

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
`,u=i();function d(){return(0,u.jsxs)(`div`,{className:`flex flex-col gap-2 rounded-md border border-border bg-card p-3 text-ui`,children:[(0,u.jsx)(`span`,{className:`font-semibold`,children:`Itens do pedido 4F2A9C`}),(0,u.jsx)(`span`,{className:`text-muted-foreground`,children:`Arroz tipo 1, 5 kg × 20`}),(0,u.jsx)(`span`,{className:`text-muted-foreground`,children:`Café torrado e moído, 500 g × 12`}),(0,u.jsx)(`span`,{className:`text-muted-foreground`,children:`Leite integral, 1 l × 48`})]})}function f(){return(0,u.jsxs)(`div`,{className:`flex flex-col gap-1 rounded-md border border-border bg-card p-3 text-ui`,children:[(0,u.jsx)(`span`,{className:`font-semibold`,children:`Resumo`}),(0,u.jsx)(`span`,{className:`text-muted-foreground tabular-nums`,children:`Total R$ 1.304,80`})]})}function p(e){return(0,u.jsx)(t,{...e,asideLabel:`Resumo do pedido`,aside:(0,u.jsx)(f,{}),children:(0,u.jsx)(d,{})})}var m=r({name:`SplitLayout`,slug:`split-layout`,category:`casca`,summary:`Conteúdo e uma lateral de largura fixa, lado a lado a partir de um breakpoint e empilhados abaixo dele, com um lado preso ao rolar.`,thumbnail:(0,u.jsx)(t,{stackBelow:`sm`,asideWidth:`48`,asideLabel:`Resumo do pedido`,aside:(0,u.jsx)(f,{}),className:`w-[32rem]`,children:(0,u.jsx)(d,{})}),thumbnailScale:.45,usage:{component:p,children:`<ItensDoPedido />`,codeProps:{aside:`<ResumoDoPedido />`,asideLabel:`"Resumo do pedido"`},controls:[{prop:`asideSide`,kind:`segment`,options:[`end`,`start`]},{prop:`asideWidth`,kind:`segment`,options:[`64`,`80`,`30%`],initial:`64`},{prop:`stackBelow`,kind:`segment`,options:[`sm`,`md`,`lg`,`xl`],initial:`sm`}]},api:[`SplitLayout`],anatomy:{parts:e,labels:{main:`Conteúdo`,aside:`Lateral`},render:e=>(0,u.jsx)(t,{classNames:e,stackBelow:`sm`,asideWidth:`48`,asideLabel:`Resumo do pedido`,aside:(0,u.jsx)(f,{}),className:`w-[32rem] max-w-full`,children:(0,u.jsx)(d,{})})},guide:{props:[{title:`Lado preso`,text:'`sticky="end"` prende a lateral enquanto o conteúdo rola; `sticky="start"` prende o conteúdo. Vale a partir do `stackBelow` (aqui `md`, 768px; o padrão é `lg`, 1024px): abaixo dele as colunas empilham, com a lateral depois do conteúdo, e nada fica preso. Role os itens.',example:n(`split-layout-pedido-com-resumo`,{"pedido-com-resumo.tsx":l,"pedido.ts":c},`app`)},{title:`Escopo do painel`,text:'Cada painel é contêiner de breakpoint: a `Row`, a `Stack` e o `hide` de dentro seguem a largura do painel, não a da tela. Os cartões só ficam dois por linha quando o conteúdo passa de 768px (`md`), e as métricas da lateral de 320px seguem empilhadas. Troque para "da tela" (`breakpointsOf="screen"`) e veja tudo se espremer.',example:n(`split-layout-escopo-do-painel`,{"escopo-do-painel.tsx":a},`wide`)},{title:`Lateral à esquerda`,text:'`asideSide="start"` põe a lateral antes do conteúdo só no visual: no código, na leitura e no Tab, o conteúdo vem primeiro. `asideWidth` aceita um token de espaço (`"64"`, 16rem) ou um valor CSS (`"30%"`), e `stackBelow="md"` deixa lado a lado já a partir de 768px.',example:n(`split-layout-filtros-a-esquerda`,{"filtros-a-esquerda.tsx":o},`wide`)},{title:`Preencher a altura`,text:"`fill` ocupa a altura do pai e, a partir do `stackBelow` (aqui `md`, 768px), cada painel rola sozinho: rolar o histórico não move os itens. Abaixo dele, empilha e quem rola é a página.",example:n(`split-layout-historico-da-fatura`,{"historico-da-fatura.tsx":s,"pedido.ts":c},`app`)}],examples:[]},a11y:{keys:[{keys:[`Tab`],action:"Para no painel que rola por dentro (preso e mais alto que a vista, ou com `fill`), para rolar pelas setas."},{keys:[`↑`,`↓`],action:`Rolam o painel focado.`}],notes:['A lateral é um `aside` (região complementar) com o nome de `asideLabel`; dê um nome que diga o que ela tem ("Resumo do pedido").','O conteúdo vem sempre antes da lateral no código: com `asideSide="start"`, só a posição na tela muda.','O conteúdo que rola por dentro vira uma região com o nome de `mainLabel` (padrão: "Conteúdo principal").']},related:[`Row`,`Page`,`Drawer`],whenToUse:`Use para o detalhe de um registro com o resumo ao lado (pedido, cliente, fatura) ou para resultados com filtros à vista.

- Para colunas da mesma importância, prefira a **Row** com **Col**.
- Para um painel que abre por cima, use a **Drawer**.`});export{m as default};