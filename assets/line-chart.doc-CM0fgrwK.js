import{n as e,t}from"./line-chart-DS0VGu24.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`/** Pedidos recebidos e entregues em cada semana do trimestre. */
export interface WeekOrders {
  label: string;
  pedidos: number;
  entregas: number;
}

export const weeks: WeekOrders[] = [
  { label: "Sem 1", pedidos: 128, entregas: 119 },
  { label: "Sem 2", pedidos: 142, entregas: 131 },
  { label: "Sem 3", pedidos: 136, entregas: 140 },
  { label: "Sem 4", pedidos: 164, entregas: 149 },
  { label: "Sem 5", pedidos: 158, entregas: 162 },
  { label: "Sem 6", pedidos: 171, entregas: 160 },
  { label: "Sem 7", pedidos: 189, entregas: 174 },
  { label: "Sem 8", pedidos: 182, entregas: 185 },
  { label: "Sem 9", pedidos: 204, entregas: 191 },
  { label: "Sem 10", pedidos: 197, entregas: 201 },
  { label: "Sem 11", pedidos: 221, entregas: 208 },
  { label: "Sem 12", pedidos: 236, entregas: 219 },
];

/** Receita e despesa da loja em cada mês do ano, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const year: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
  { label: "Jul", receita: 53_800, despesa: 36_900 },
  { label: "Ago", receita: 56_200, despesa: 37_400 },
  { label: "Set", receita: 54_600, despesa: 38_800 },
  { label: "Out", receita: 59_100, despesa: 39_200 },
  { label: "Nov", receita: 66_400, despesa: 43_700 },
  { label: "Dez", receita: 72_900, despesa: 47_100 },
];

/** O estoque do café contado a cada dia; nos dias sem contagem, não há valor. */
export const stockCount: { label: string; value: number | null }[] = [
  { label: "02/03", value: 312 },
  { label: "03/03", value: 287 },
  { label: "04/03", value: 261 },
  { label: "05/03", value: null },
  { label: "06/03", value: null },
  { label: "07/03", value: 198 },
  { label: "08/03", value: 174 },
  { label: "09/03", value: 420 },
  { label: "10/03", value: 396 },
];
`,o=`import { LineChart } from "@geminexus/reactify";

import { stockCount } from "./dados";

export default function StockCount() {
  return (
    <div className="w-full max-w-2xl">
      {/* Nos dias sem contagem (\`value: null\`), a linha abre um buraco em vez
          de ligar os vizinhos. \`dots\` marca cada contagem, e a linha reta
          (\`smooth={false}\`) não sugere valor entre elas. */}
      <LineChart
        label="Estoque de café contado por dia, em pacotes"
        items={stockCount}
        dots
        smooth={false}
        color="progress"
        min={0}
        valueLabel="Pacotes"
        categoryLabel="Dia"
      />
    </div>
  );
}
`,s=`import { ButtonToggle, LineChart, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { weeks } from "./dados";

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
      <LineChart
        label="Pedidos por semana"
        loading={current === "carregando"}
        items={current === "vazio" ? [] : weeks.slice(0, 6)}
        getItemValue={(week) => week.pedidos}
        empty="Nenhum pedido neste período."
        showTable={current === "tabela"}
        valueLabel="Pedidos"
        categoryLabel="Semana"
      />
    </Stack>
  );
}
`,c=`import { Card, Col, LineChart, Metric, Row } from "@geminexus/reactify";

import { weeks } from "./dados";

export default function OrdersPanel() {
  const last = weeks[weeks.length - 1];
  const previous = weeks[weeks.length - 2];
  return (
    <Row gap="md">
      <Col cols={12} md={4}>
        <Card variant="outlined" className="h-full">
          <Metric
            size="lg"
            label="Pedidos na semana"
            value={last.pedidos}
            delta={{
              value: last.pedidos - previous.pedidos,
              label: "vs. semana anterior",
              goodWhen: "up",
            }}
          />
        </Card>
      </Col>
      <Col cols={12} md={8}>
        <Card variant="outlined" title="Pedidos e entregas" subtitle="Últimas 12 semanas">
          <LineChart
            label="Pedidos e entregas por semana"
            height={200}
            items={weeks}
            series={[
              { key: "pedidos", label: "Pedidos" },
              { key: "entregas", label: "Entregas", color: "success" },
            ]}
            categoryLabel="Semana"
          />
        </Card>
      </Col>
    </Row>
  );
}
`,l=`import { LineChart } from "@geminexus/reactify";

import { weeks } from "./dados";

export default function OrdersPerWeek() {
  return (
    <div className="w-full max-w-2xl">
      {/* Uma série só: o valor sai de \`getItemValue\`. Passe o ponteiro, ou
          entre com Tab e use as setas, para ler cada semana. */}
      <LineChart
        label="Pedidos por semana"
        items={weeks}
        getItemValue={(week) => week.pedidos}
        valueLabel="Pedidos"
        categoryLabel="Semana"
      />
    </div>
  );
}
`,u=`import { LineChart } from "@geminexus/reactify";

import { year } from "./dados";

export default function RevenueAndExpenses() {
  return (
    <div className="w-full max-w-2xl">
      {/* \`type="area"\` preenche até a base (o eixo parte do zero) e dá peso
          ao volume. A legenda mostra e esconde cada série. */}
      <LineChart
        label="Receita e despesa por mês"
        type="area"
        items={year}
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
`,d=i(),f=[{label:`Sem 1`,pedidos:128,entregas:119},{label:`Sem 2`,pedidos:142,entregas:131},{label:`Sem 3`,pedidos:136,entregas:140},{label:`Sem 4`,pedidos:164,entregas:149},{label:`Sem 5`,pedidos:158,entregas:162},{label:`Sem 6`,pedidos:171,entregas:160},{label:`Sem 7`,pedidos:189,entregas:174},{label:`Sem 8`,pedidos:182,entregas:185}],p=[{key:`pedidos`,label:`Pedidos`},{key:`entregas`,label:`Entregas`,color:`success`}];function m(e){return(0,d.jsx)(`div`,{className:`w-full max-w-xl`,children:(0,d.jsx)(t,{...e,label:`Pedidos e entregas por semana`,items:f,series:p})})}var h=r({name:`LineChart`,slug:`line-chart`,category:`dados`,summary:`Gráfico de linha para o painel: a evolução de um ou mais números no tempo, em linha ou área, com eixo formatado, legenda, dica e a tabela de dados para o leitor de tela.`,thumbnail:(0,d.jsx)(`div`,{className:`w-80 rounded-lg border border-border bg-card p-4`,children:(0,d.jsx)(t,{label:`Pedidos por semana`,type:`area`,height:140,items:f,getItemValue:e=>e.pedidos,animate:!1})}),thumbnailScale:.8,usage:{component:m,codeProps:{label:`"Pedidos e entregas por semana"`,items:`weeks`,series:`series`},controls:[{prop:`type`,kind:`segment`,options:[`line`,`area`]},{prop:`smooth`,kind:`switch`,initial:!0},{prop:`dots`,kind:`switch`},{prop:`grid`,kind:`switch`,initial:!0},{prop:`legend`,kind:`segment`,options:[`bottom`,`top`]}]},api:[`LineChart`],anatomy:{parts:e,labels:{plot:`Área do desenho`,grid:`Linha de grade`,axis:`Linha de base`,axisLabel:`Texto do eixo`,line:`Linha`,area:`Área`,dot:`Ponto`,legend:`Legenda`,legendItem:`Item da legenda`,tooltip:`Dica`,table:`Tabela de dados`,empty:`Vazio`},render:e=>(0,d.jsx)(`div`,{className:`w-full @container`,children:(0,d.jsx)(t,{label:`Pedidos e entregas por semana`,type:`area`,dots:!0,height:180,items:f.slice(0,5),series:p,animate:!1,classNames:e})})},guide:{props:[{title:`Uma série`,text:"O mínimo é `label` e `items`: cada item traz o `label` do ponto no eixo e o `value`. Com o dado do app, `getItemLabel` e `getItemValue` dizem de onde saem. Sem `min`, o eixo começa perto do menor valor, o que mostra melhor a variação; passe `min={0}` quando a distância até o zero importa. Os rótulos do eixo que não cabem somem de n em n, em vez de se sobrepor.",example:n(`line-chart-pedidos-por-semana`,{"pedidos-por-semana.tsx":l,"dados.ts":a})},{title:`Área e várias séries`,text:'`type="area"` preenche da linha até a base e faz o eixo partir do zero: dá peso ao volume. `series` lista as séries (a `key` é o campo do item com o valor), cada uma com a cor de um tom do kit ou uma cor CSS; sem `color`, vale a paleta do kit. `format` vale na dica e na tabela e `tickFormat`, no eixo. A legenda mostra e esconde cada série no clique.',example:n(`line-chart-receita-e-despesa`,{"receita-e-despesa.tsx":u,"dados.ts":a})},{title:`Valor ausente, pontos e linha reta`,text:"O item sem valor (`null`) abre um buraco: a linha não liga os dois vizinhos por cima de um dado que não existe, e a tabela diz “Sem valor”. `dots` marca cada ponto (sem ela, só o ativo aparece), e `smooth={false}` troca a curva por retas, para não sugerir valor entre duas medidas.",example:n(`line-chart-dias-sem-contagem`,{"dias-sem-contagem.tsx":o,"dados.ts":a})},{title:`Carregando, vazio e a tabela`,text:"`loading` troca o desenho por um esqueleto da mesma altura, numa região que anuncia o carregamento. Sem itens (ou sem nenhum valor), aparece o `empty`. A tabela de dados existe sempre para o leitor de tela; `showTable` a põe à vista.",example:n(`line-chart-estados`,{"estados.tsx":s,"dados.ts":a})}],examples:[{title:`No painel, ao lado da métrica`,text:"Dentro de um `Card`, com a `Metric` da semana ao lado. O gráfico segue a largura do cartão: abaixo de `md` (768px), os dois cartões empilham e parte dos rótulos do eixo some para os outros caberem.",example:n(`line-chart-no-painel`,{"no-painel.tsx":c,"dados.ts":a},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Chega à área do desenho (uma parada só) e aos itens da legenda.`},{keys:[`→`,`↓`],action:`Vai ao próximo ponto; a dica aparece e os valores são anunciados.`},{keys:[`←`,`↑`],action:`Volta ao ponto anterior.`},{keys:[`Home`,`End`],action:`Vai ao primeiro e ao último ponto.`},{keys:[`Enter`,`Espaço`],action:"Ativa o ponto (`onItemClick` ou `itemHref`)."},{keys:[`Esc`],action:`Tira a dica.`}],notes:["A raiz é um grupo com o nome do `label`; a área do desenho é uma imagem com o mesmo nome e a instrução das setas.","A tabela de dados traz cada ponto e o valor de cada série, formatados: é o equivalente do gráfico para o leitor de tela. `showTable` a mostra para todos.",`A cor nunca é o único sinal: a legenda nomeia cada série, a escondida fica riscada e a dica repete o nome ao lado do valor.`,`No movimento reduzido, a linha já nasce desenhada.`]},related:[`BarChart`,`DonutChart`,`Sparkline`,`Metric`],whenToUse:`Use para mostrar como um número evolui no tempo: pedidos por semana, receita por mês, estoque por dia.

- Para comparar categorias sem ordem no tempo, use o **BarChart**.
- Para a participação num total, use o **DonutChart**.
- Para só o rumo, sem eixos, use o **Sparkline**.
- Não é uma biblioteca de gráficos: zoom, seleção de intervalo, dois eixos de valor e escala logarítmica ficam de fora.`});export{h as default};