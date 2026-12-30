import{n as e,t}from"./bar-chart-CVh4_5FQ.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`/** Receita e despesa da loja em cada mês do semestre, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const semester: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
];

/** Pedidos de cada mês pelo estado em que terminaram. */
export interface MonthOrders {
  label: string;
  entregues: number;
  emRota: number;
  cancelados: number;
}

export const ordersByStatus: MonthOrders[] = [
  { label: "Jan", entregues: 312, emRota: 0, cancelados: 18 },
  { label: "Fev", entregues: 287, emRota: 0, cancelados: 22 },
  { label: "Mar", entregues: 341, emRota: 0, cancelados: 15 },
  { label: "Abr", entregues: 366, emRota: 0, cancelados: 19 },
  { label: "Mai", entregues: 402, emRota: 0, cancelados: 24 },
  { label: "Jun", entregues: 318, emRota: 64, cancelados: 11 },
];

/** Os produtos mais vendidos do mês, em unidades. */
export interface ProductSales {
  id: string;
  name: string;
  units: number;
}

export const topProducts: ProductSales[] = [
  { id: "CAF-500", name: "Café torrado e moído, 500 g", units: 1_284 },
  { id: "ARZ-5KG", name: "Arroz tipo 1, 5 kg", units: 962 },
  { id: "FEJ-1KG", name: "Feijão carioca, 1 kg", units: 871 },
  { id: "OLE-900", name: "Óleo de soja, 900 ml", units: 655 },
  { id: "ACU-1KG", name: "Açúcar cristal, 1 kg", units: 548 },
  { id: "MAC-500", name: "Macarrão espaguete, 500 g", units: 402 },
];
`,o=`import { BarChart, ButtonToggle, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { semester } from "./dados";

const states = [
  { value: "dados", label: "Com dados" },
  { value: "carregando", label: "Carregando" },
  { value: "vazio", label: "Vazio" },
  { value: "tabela", label: "Com a tabela" },
];

export default function ChartStates() {
  const [state, setState] = useState(["dados"]);
  const current = state[0];
  return (
    <Stack gap="md" className="w-full max-w-2xl">
      <ButtonToggle
        label="Estado do gráfico"
        items={states}
        value={state}
        onValueChange={setState}
        mandatory
      />
      <BarChart
        label="Receita por mês"
        // Carregando, o esqueleto ocupa a altura do desenho; sem itens, o
        // \`empty\` diz o que falta, no lugar do texto padrão do kit.
        loading={current === "carregando"}
        items={current === "vazio" ? [] : semester}
        getItemValue={(month) => month.receita}
        empty="Nenhuma venda registrada neste período."
        // A tabela de dados fica à vista com \`showTable\`; sem ela, é só do leitor de tela.
        showTable={current === "tabela"}
        format="currency"
        tickFormat="compact"
        valueLabel="Receita"
        categoryLabel="Mês"
      />
    </Stack>
  );
}
`,s=`import { BarChart, toast } from "@geminexus/reactify";

import { topProducts } from "./dados";

export default function TopProducts() {
  return (
    <div className="w-full max-w-2xl">
      {/* Deitado, o nome longo do produto cabe ao lado da barra, e o valor
          fica escrito na ponta. Clicar (ou Enter) abre o produto. */}
      <BarChart
        label="Produtos mais vendidos no mês, em unidades"
        direction="horizontal"
        items={topProducts}
        getItemId={(product) => product.id}
        getItemLabel={(product) => product.name}
        getItemValue={(product) => product.units}
        valueLabels
        grid={false}
        valueLabel="Unidades"
        categoryLabel="Produto"
        onItemClick={(product) => toast(\`Abrir \${product.name}\`)}
      />
    </div>
  );
}
`,c=`import { BarChart, Card, Col, Metric, Row } from "@geminexus/reactify";

import { semester } from "./dados";

export default function RevenuePanel() {
  const total = semester.reduce((sum, month) => sum + month.receita, 0);
  const last = semester[semester.length - 1];
  const previous = semester[semester.length - 2];
  return (
    <Row gap="md">
      <Col cols={12} md={4}>
        <Card variant="outlined" className="h-full">
          <Metric
            size="lg"
            label="Receita no semestre"
            value={total}
            format="currency"
            delta={{
              value: (last.receita - previous.receita) / previous.receita,
              format: "percent",
              fractionDigits: 1,
              label: "junho vs. maio",
              goodWhen: "up",
            }}
          />
        </Card>
      </Col>
      <Col cols={12} md={8}>
        <Card variant="outlined" title="Receita e despesa" subtitle="Janeiro a junho">
          <BarChart
            label="Receita e despesa por mês"
            height={200}
            items={semester}
            series={[
              { key: "receita", label: "Receita" },
              { key: "despesa", label: "Despesa", color: "warning" },
            ]}
            format="currency"
            tickFormat="compact"
            categoryLabel="Mês"
          />
        </Card>
      </Col>
    </Row>
  );
}
`,l=`import { BarChart } from "@geminexus/reactify";

import { ordersByStatus } from "./dados";

export default function OrdersByStatus() {
  return (
    <div className="w-full max-w-2xl">
      {/* \`stacked\` empilha as séries numa barra por mês: a altura é o total
          de pedidos e as cores, a parte de cada estado. */}
      <BarChart
        label="Pedidos por mês, pelo estado final"
        items={ordersByStatus}
        series={[
          { key: "entregues", label: "Entregues", color: "success" },
          { key: "emRota", label: "Em rota", color: "progress" },
          { key: "cancelados", label: "Cancelados", color: "danger" },
        ]}
        stacked
        valueLabels
        legend="top"
        categoryLabel="Mês"
      />
    </div>
  );
}
`,u=`import { BarChart } from "@geminexus/reactify";

import { semester } from "./dados";

export default function RevenueAndExpenses() {
  return (
    <div className="w-full max-w-2xl">
      {/* Duas séries lado a lado. A \`key\` é o campo do item com o valor; a
          legenda mostra e esconde cada série no clique. */}
      <BarChart
        label="Receita e despesa por mês"
        items={semester}
        series={[
          { key: "receita", label: "Receita" },
          { key: "despesa", label: "Despesa", color: "warning" },
        ]}
        format="currency"
        tickFormat="compact"
        categoryLabel="Mês"
      />
    </div>
  );
}
`,d=`import { BarChart } from "@geminexus/reactify";

import { semester } from "./dados";

export default function RevenuePerMonth() {
  return (
    <div className="w-full max-w-2xl">
      {/* Uma série só: o valor sai de \`getItemValue\`. O eixo abrevia
          ("40 mil") e a dica e a tabela trazem o valor inteiro, em moeda. */}
      <BarChart
        label="Receita por mês"
        items={semester}
        getItemValue={(month) => month.receita}
        format="currency"
        tickFormat="compact"
        valueLabel="Receita"
        categoryLabel="Mês"
      />
    </div>
  );
}
`,f=i(),p=[{label:`Jan`,receita:42300,despesa:31200},{label:`Fev`,receita:38900,despesa:29400},{label:`Mar`,receita:45100,despesa:33800},{label:`Abr`,receita:48200,despesa:32100},{label:`Mai`,receita:51700,despesa:35600},{label:`Jun`,receita:49400,despesa:34300}],m=[{key:`receita`,label:`Receita`},{key:`despesa`,label:`Despesa`,color:`warning`}];function h(e){return(0,f.jsx)(`div`,{className:`w-full max-w-xl`,children:(0,f.jsx)(t,{...e,label:`Receita e despesa por mês`,items:p,series:m,format:`currency`,tickFormat:`compact`})})}var g=r({name:`BarChart`,slug:`bar-chart`,category:`dados`,summary:`Gráfico de barras para o painel: em pé ou deitadas, lado a lado ou empilhadas, com eixo formatado, legenda, dica e a tabela de dados para o leitor de tela.`,thumbnail:(0,f.jsx)(`div`,{className:`w-80 rounded-lg border border-border bg-card p-4`,children:(0,f.jsx)(t,{label:`Receita por mês`,height:140,items:p,getItemValue:e=>e.receita,tickFormat:`compact`,animate:!1})}),thumbnailScale:.8,usage:{component:h,codeProps:{label:`"Receita e despesa por mês"`,items:`semester`,series:`series`,format:`"currency"`,tickFormat:`"compact"`},controls:[{prop:`direction`,kind:`segment`,options:[`vertical`,`horizontal`]},{prop:`stacked`,kind:`switch`},{prop:`valueLabels`,kind:`switch`},{prop:`grid`,kind:`switch`,initial:!0},{prop:`legend`,kind:`segment`,options:[`bottom`,`top`]}]},api:[`BarChart`],anatomy:{parts:e,labels:{plot:`Área do desenho`,grid:`Linha de grade`,axis:`Linha de base`,axisLabel:`Texto do eixo`,bar:`Barra`,valueLabel:`Valor na barra`,legend:`Legenda`,legendItem:`Item da legenda`,tooltip:`Dica`,table:`Tabela de dados`,empty:`Vazio`},render:e=>(0,f.jsx)(`div`,{className:`w-full @container`,children:(0,f.jsx)(t,{label:`Pedidos por mês`,height:180,items:p.slice(0,4),series:[{key:`receita`,label:`Loja`},{key:`despesa`,label:`Site`,color:`success`}],tickFormat:`compact`,valueLabels:!0,stacked:!0,animate:!1,classNames:e})})},guide:{props:[{title:`Uma série`,text:"O mínimo é `label` e `items`: cada item traz o `label` da categoria e o `value`. Com o dado do app, `getItemLabel` e `getItemValue` dizem de onde saem (aqui, a receita de cada mês). `format` vale na dica e na tabela, com os mesmos formatos da `Metric`, no `locale` e na `currency` do `KitProvider`; `tickFormat` troca o do eixo, e `compact` abrevia “40 mil”. A largura é a do contêiner e a altura vem de `height` (padrão 240 px).",example:n(`bar-chart-receita-por-mes`,{"receita-por-mes.tsx":d,"dados.ts":a})},{title:`Várias séries e a legenda`,text:'`series` lista as séries: a `key` é o campo do item com o valor (ou passe `getValue`), o `label` vai à legenda, à dica e à tabela, e `color` é um tom do kit ou uma cor CSS. Sem `color`, cada série pega a próxima cor da paleta do kit, que passa contraste nos dois temas. Use o tom pelo significado (despesa em `warning`), não para enfeitar. Clicar num item da legenda esconde a série e o eixo se ajusta; a última à vista não some. `legend` é `"bottom"`, `"top"` ou `false`.',example:n(`bar-chart-receita-e-despesa`,{"receita-e-despesa.tsx":u,"dados.ts":a})},{title:`Empilhadas`,text:"`stacked` soma as séries numa barra por categoria: a altura é o total e cada cor, a parte. Serve quando o total importa tanto quanto a divisão (pedidos do mês por estado). `valueLabels` escreve o valor na barra; no empilhado, o total. Em pé, o valor que não cabe na largura da barra não aparece.",example:n(`bar-chart-pedidos-por-status`,{"pedidos-por-status.tsx":l,"dados.ts":a})},{title:`Deitadas, para ranking`,text:'`direction="horizontal"` deita as barras: o nome da categoria fica ao lado, sem cortar nem inclinar, e a altura cresce com a quantidade de itens (36 px cada, ou a `height` dada). É a forma do ranking e de toda lista com rótulo longo. `onItemClick` recebe o item ao clicar numa categoria ou com Enter nela; `itemHref` a torna um link do `KitProvider`.',example:n(`bar-chart-mais-vendidos`,{"mais-vendidos.tsx":s,"dados.ts":a})},{title:`Carregando, vazio e a tabela`,text:"`loading` troca o desenho por um esqueleto da mesma altura, numa região que anuncia o carregamento. Sem itens (ou sem nenhum valor), aparece o `empty`, com o texto do kit por padrão. A tabela de dados existe sempre para o leitor de tela; `showTable` a põe à vista, embaixo do gráfico.",example:n(`bar-chart-estados`,{"estados.tsx":o,"dados.ts":a})}],examples:[{title:`No painel, ao lado da métrica`,text:"Dentro de um `Card`, com a `Metric` do total ao lado. O gráfico segue a largura do cartão: abaixo de `md` (768px), os dois cartões empilham e os rótulos do eixo que não cabem somem de dois em dois, em vez de se sobrepor.",example:n(`bar-chart-no-painel`,{"no-painel.tsx":c,"dados.ts":a},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Chega à área do desenho (uma parada só) e aos itens da legenda.`},{keys:[`→`,`↓`],action:`Vai à próxima categoria; a dica aparece e o valor é anunciado.`},{keys:[`←`,`↑`],action:`Volta à categoria anterior.`},{keys:[`Home`,`End`],action:`Vai à primeira e à última categoria.`},{keys:[`Enter`,`Espaço`],action:"Ativa a categoria (`onItemClick` ou `itemHref`)."},{keys:[`Esc`],action:`Tira a dica.`}],notes:["A raiz é um grupo com o nome do `label`; a área do desenho é uma imagem com o mesmo nome e a instrução das setas.","A tabela de dados traz cada categoria e o valor de cada série, formatados: é o equivalente do gráfico para o leitor de tela. `showTable` a mostra para todos.",`A cor nunca é o único sinal: a legenda nomeia cada série, a série escondida fica riscada, com a amostra de cor vazada, e a dica repete o nome ao lado do valor.`,"Os itens da legenda são botões com `aria-pressed`.",`No movimento reduzido, as barras já nascem desenhadas.`]},related:[`LineChart`,`DonutChart`,`Sparkline`,`Metric`],whenToUse:`Use para comparar valores entre categorias: receita por mês, pedidos por estado, os produtos mais vendidos.

- Para a evolução de um número no tempo, com muitos pontos, use o **LineChart**.
- Para a participação de poucas partes num total, use o **DonutChart**.
- Para só o rumo, sem eixos, use o **Sparkline** (ou a **Metric** com \`sparkline\`).
- Não é uma biblioteca de gráficos: zoom, seleção de intervalo, dois eixos de valor e escala logarítmica ficam de fora.`});export{g as default};