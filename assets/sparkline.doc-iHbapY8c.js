import{n as e,t}from"./sparkline-B00S9qsJ.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`import { Sparkline, Stack } from "@geminexus/reactify";

import { ordersPerDay, returnsPerDay } from "./series";

export default function ColorAndLastPoint() {
  return (
    <Stack gap="lg" className="w-full max-w-xs">
      {/* A alta de pedidos é boa: verde, com o disco no valor de hoje. */}
      <Sparkline
        data={ordersPerDay}
        type="area"
        color="success"
        showLast
        height={48}
        label="Pedidos por dia"
      />
      <Sparkline data={returnsPerDay} color="warning" showLast label="Devoluções por dia" />
    </Stack>
  );
}
`,o=`import { Sparkline, Stack } from "@geminexus/reactify";

import { ordersPerDay } from "./series";

export default function Shapes() {
  return (
    <Stack gap="lg" className="w-full max-w-xs">
      <Sparkline data={ordersPerDay} label="Pedidos por dia, em linha" />
      <Sparkline data={ordersPerDay} type="area" label="Pedidos por dia, em área" />
      <Sparkline data={ordersPerDay} type="bar" label="Pedidos por dia, em barras" />
    </Stack>
  );
}
`,s=`import { Sparkline, Stack } from "@geminexus/reactify";

// Ocupação do depósito, em porcentagem: varia pouco, perto do teto.
const occupancy = [82, 84, 83, 86, 85, 88, 87];

export default function Axis() {
  return (
    <Stack gap="lg" className="w-full max-w-xs">
      {/* Sem \`min\` e \`max\`, o eixo vai do menor ao maior valor: a variação parece grande. */}
      <Sparkline data={occupancy} label="Ocupação do depósito, eixo da série" />
      {/* De 0 a 100, o desenho mostra a ocupação como ela é: alta e estável. */}
      <Sparkline
        data={occupancy}
        min={0}
        max={100}
        format="integer"
        label="Ocupação do depósito, de 0 a 100"
      />
    </Stack>
  );
}
`,c=`import { Card, Metric, Row, Col } from "@geminexus/reactify";

import { averageTicket, ordersPerDay, returnsPerDay } from "./series";

export default function SalesPanel() {
  return (
    <Row gap="md">
      <Col cols={12} md={4}>
        <Card variant="outlined">
          <Metric
            size="lg"
            label="Pedidos hoje"
            value={46}
            delta={{ value: 0.18, format: "percent", label: "vs. ontem", goodWhen: "up" }}
            sparkline={ordersPerDay}
          />
        </Card>
      </Col>
      <Col cols={12} md={4}>
        <Card variant="outlined">
          <Metric
            size="lg"
            label="Devoluções hoje"
            value={2}
            delta={{ value: -2, label: "vs. ontem", goodWhen: "down" }}
            sparkline={returnsPerDay}
          />
        </Card>
      </Col>
      <Col cols={12} md={4}>
        <Card variant="outlined">
          <Metric
            size="lg"
            label="Ticket médio"
            value={182.4}
            format="currency"
            sparkline={averageTicket}
          />
        </Card>
      </Col>
    </Row>
  );
}
`,l=`// Pedidos por dia nas duas últimas semanas, do mais antigo ao mais novo.
export const ordersPerDay = [18, 22, 19, 27, 24, 31, 29, 26, 34, 38, 33, 41, 39, 46];

// Devoluções por dia no mesmo período: caem, o que é bom.
export const returnsPerDay = [9, 8, 9, 7, 8, 6, 6, 7, 5, 4, 5, 3, 4, 2];

// Ticket médio por semana, em reais.
export const averageTicket = [170, 176, 171, 180, 178, 184, 182.4];

export interface ProductSales {
  sku: string;
  name: string;
  /** Unidades vendidas por semana, nas últimas oito. */
  weekly: number[];
  /** Unidades vendidas na semana mais recente (o último valor de \`weekly\`). */
  lastWeek: number;
}

export const productSales: ProductSales[] = [
  {
    sku: "CAD-200",
    name: "Caderno universitário 200 folhas",
    weekly: [42, 48, 51, 47, 60, 66, 71, 78],
    lastWeek: 78,
  },
  {
    sku: "CAN-012",
    name: "Caneta esferográfica azul (cx. 12)",
    weekly: [90, 84, 88, 80, 76, 79, 70, 64],
    lastWeek: 64,
  },
  {
    sku: "AGE-026",
    name: "Agenda 2026 capa dura",
    weekly: [12, 14, 13, 13, 14, 12, 13, 13],
    lastWeek: 13,
  },
  {
    sku: "PAP-A4",
    name: "Papel sulfite A4 (resma)",
    weekly: [120, 132, 128, 140, 151, 149, 160, 172],
    lastWeek: 172,
  },
];
`,u=`import { DataTable, Sparkline, type ColumnConfig } from "@geminexus/reactify";

import { productSales, type ProductSales } from "./series";

const columns: ColumnConfig<ProductSales>[] = [
  { id: "name", header: "Produto", priority: 1 },
  {
    id: "weekly",
    header: "Últimas 8 semanas",
    type: "custom",
    priority: 2,
    cell: (row) => (
      <Sparkline
        data={row.weekly}
        height={24}
        className="w-28"
        label={\`Vendas semanais de \${row.name}\`}
        format="integer"
      />
    ),
  },
  { id: "lastWeek", header: "Na semana", type: "number", priority: 1 },
];

export default function SalesByProduct() {
  return <DataTable items={productSales} columns={columns} getItemId={(row) => row.sku} />;
}
`,d=i(),f=[18,22,19,27,24,31,29,26,34,38,33,41,39,46];function p(e){return(0,d.jsx)(`div`,{className:`w-56 max-w-full`,children:(0,d.jsx)(t,{...e,data:f,label:`Pedidos nos últimos 14 dias`})})}var m=r({name:`Sparkline`,slug:`sparkline`,category:`dados`,summary:`Gráfico pequeno, sem eixos, que mostra a tendência de um número: em linha, área ou barras, na largura do contêiner.`,thumbnail:(0,d.jsxs)(`div`,{className:`flex w-64 flex-col gap-3 rounded-lg border border-border bg-card p-4`,children:[(0,d.jsx)(`span`,{className:`text-meta text-muted-foreground`,children:`Pedidos nos últimos 14 dias`}),(0,d.jsx)(t,{data:f,type:`area`,height:48,showLast:!0,animate:!1})]}),thumbnailScale:.9,usage:{component:p,codeProps:{data:`ordersPerDay`,label:`"Pedidos nos últimos 14 dias"`},controls:[{prop:`type`,kind:`segment`,options:[`line`,`area`,`bar`]},{prop:`color`,kind:`color`,options:[`primary`,`success`,`warning`,`danger`,`neutral`],initial:`primary`},{prop:`smooth`,kind:`switch`,initial:!0},{prop:`showLast`,kind:`switch`}]},api:[`Sparkline`],anatomy:{parts:e,labels:{chart:`Gráfico`,line:`Linha`,area:`Área`,bar:`Barra`,dot:`Último ponto`},render:e=>(0,d.jsx)(`div`,{className:`w-56`,children:(0,d.jsx)(t,{data:f,type:`area`,height:48,showLast:!0,animate:!1,label:`Pedidos nos últimos 14 dias`,classNames:e})})},guide:{props:[{title:`Linha, área e barras`,text:'`type` é `"line"`, `"area"`, `"bar"` (padrão `"line"`). A linha mostra o rumo; a área dá peso ao volume; as barras servem a contagens por período, com a última (a de agora) em destaque. A largura é a do contêiner e a altura vem de `height`, em px.',example:n(`sparkline-desenhos`,{"desenhos.tsx":o,"series.ts":l})},{title:`Cor e último ponto`,text:"`color` é um tom do kit ou uma cor CSS: use o tom pelo significado (alta boa em `success`, atenção em `warning`), não para enfeitar. `showLast` marca o valor mais novo com um disco, na linha e na área.",example:n(`sparkline-cor-e-ultimo-ponto`,{"cor-e-ultimo-ponto.tsx":a,"series.ts":l})},{title:`O eixo`,text:"Sem `min` e `max`, o eixo vai do menor ao maior valor da série, o que amplia a variação (nas barras, o piso é o zero). Quando a escala tem limites conhecidos, como uma porcentagem, passe os dois: o desenho deixa de exagerar.",example:n(`sparkline-eixo`,{"eixo.tsx":s})}],examples:[{title:`Painel de vendas`,text:'A `Metric` desenha a série sozinha com `sparkline`, na cor da variação: verde na direção boa (`delta.goodWhen`), vermelho na ruim e a primária sem ela. `size="lg"` dá o número de destaque.',example:n(`sparkline-painel-de-vendas`,{"painel-de-vendas.tsx":c,"series.ts":l},`wide`)},{title:`Vendas por produto`,text:"Numa coluna `custom` da `DataTable`, um gráfico de 24px por linha compara o rumo dos produtos de relance. Cada um leva o `label` com o nome do produto.",example:n(`sparkline-vendas-por-produto`,{"vendas-por-produto.tsx":u,"series.ts":l},`wide`)}]},a11y:{notes:['Com `label`, a peça é uma imagem (`role="img"`) cujo nome é o rótulo seguido do resumo da série: primeiro e último valor, mínimo e máximo, no `format` pedido.',"Sem `label`, é decorativa (`aria-hidden`): use assim só quando o número e a variação ao lado já dizem o essencial, como na `Metric`.",`A cor nunca é o único sinal: a tendência está no desenho, e o resumo lido traz os valores.`,`No movimento reduzido, a linha já nasce desenhada.`]},related:[`Metric`,`Progress`,`DataTable`],whenToUse:`Use para mostrar o rumo de um número num espaço pequeno: ao lado de uma métrica, numa célula de tabela, num cartão.

- Não tem eixos, legenda nem dica por ponto: para ler valores exatos, use uma tabela ou um gráfico completo.
- Para o andamento de uma tarefa, use o **Progress**.
- Para o número com a variação, use a **Metric** com \`sparkline\`.`});export{m as default};