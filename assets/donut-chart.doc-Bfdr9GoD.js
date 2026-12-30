import{n as e,t}from"./donut-chart-D88hfAO0.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`import { DonutChart, toast } from "@geminexus/reactify";

import { ordersByChannel } from "./dados";

export default function OrdersByChannel() {
  return (
    <div className="w-full max-w-md">
      {/* A legenda embaixo, com a contagem no lugar da porcentagem, e a cor
          de cada fatia escolhida pelo app. Clicar numa fatia filtra a lista. */}
      <DonutChart
        label="Pedidos do mês por canal"
        items={ordersByChannel}
        getItemColor={(_, index) => (["primary", "progress", "success", "neutral"] as const)[index]}
        legend="bottom"
        legendValues="value"
        centerLabel="Pedidos"
        valueLabel="Pedidos"
        categoryLabel="Canal"
        onItemClick={(channel) => toast(\`Filtrar por \${channel.label}\`)}
      />
    </div>
  );
}
`,o=`/** As vendas do mês por categoria de produto, na moeda do provider. */
export interface CategorySales {
  id: string;
  label: string;
  value: number;
}

export const salesByCategory: CategorySales[] = [
  { id: "cafes", label: "Cafés", value: 21_480 },
  { id: "mercearia", label: "Mercearia", value: 14_260 },
  { id: "laticinios", label: "Laticínios", value: 8_920 },
  { id: "limpeza", label: "Limpeza", value: 4_870 },
  { id: "outros", label: "Outros", value: 2_170 },
];

/** Os pedidos do mês pelo canal em que chegaram. */
export const ordersByChannel = [
  { label: "Loja", value: 412 },
  { label: "Site", value: 286 },
  { label: "WhatsApp", value: 148 },
  { label: "Telefone", value: 39 },
];
`,s=`import { ButtonToggle, DonutChart, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { salesByCategory } from "./dados";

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
    <Stack gap="md" className="w-full max-w-md">
      <ButtonToggle
        label="Estado do gráfico"
        items={states}
        value={state}
        onValueChange={setState}
        mandatory
      />
      <DonutChart
        label="Vendas do mês por categoria"
        loading={current === "carregando"}
        items={current === "vazio" ? [] : salesByCategory}
        empty="Nenhuma venda neste mês."
        showTable={current === "tabela"}
        format="currency"
        valueLabel="Vendas"
      />
    </Stack>
  );
}
`,c=`import { Card, Col, DonutChart, Metric, Row, Stack } from "@geminexus/reactify";

import { ordersByChannel, salesByCategory } from "./dados";

export default function SalesPanel() {
  const sales = salesByCategory.reduce((sum, category) => sum + category.value, 0);
  const orders = ordersByChannel.reduce((sum, channel) => sum + channel.value, 0);
  return (
    <Row gap="md">
      <Col cols={12} md={5}>
        <Stack gap="md" className="h-full">
          <Card variant="outlined">
            <Metric size="lg" label="Vendas no mês" value={sales} format="currency" />
          </Card>
          <Card variant="outlined">
            <Metric label="Ticket médio" value={sales / orders} format="currency" />
          </Card>
        </Stack>
      </Col>
      <Col cols={12} md={7}>
        <Card variant="outlined" title="Vendas por categoria" subtitle="Março de 2026">
          <DonutChart
            label="Vendas do mês por categoria"
            size={160}
            items={salesByCategory}
            format="currency"
            // O número do cartão ao lado já diz o total: o miolo fica só com o rótulo curto.
            centerValue={null}
            centerLabel="5 categorias"
            valueLabel="Vendas"
          />
        </Card>
      </Col>
    </Row>
  );
}
`,l=`import { DonutChart } from "@geminexus/reactify";

import { ordersByChannel } from "./dados";

export default function ChannelsPie() {
  return (
    <div className="w-full max-w-md">
      {/* \`type="pie"\` fecha o miolo: sem total no centro, só as fatias. */}
      <DonutChart
        label="Pedidos do mês por canal"
        type="pie"
        size={160}
        items={ordersByChannel}
        valueLabel="Pedidos"
        categoryLabel="Canal"
      />
    </div>
  );
}
`,u=`import { DonutChart } from "@geminexus/reactify";

import { salesByCategory } from "./dados";

export default function SalesByCategory() {
  return (
    <div className="w-full max-w-md">
      {/* O total fica no miolo, no \`format\` pedido, e a legenda traz a
          participação de cada categoria. */}
      <DonutChart
        label="Vendas do mês por categoria"
        items={salesByCategory}
        format="currency"
        centerLabel="Vendas no mês"
        valueLabel="Vendas"
      />
    </div>
  );
}
`,d=i(),f=[{label:`Cafés`,value:21480},{label:`Mercearia`,value:14260},{label:`Laticínios`,value:8920},{label:`Limpeza`,value:4870},{label:`Outros`,value:2170}];function p(e){return(0,d.jsx)(`div`,{className:`w-full max-w-md`,children:(0,d.jsx)(t,{...e,label:`Vendas do mês por categoria`,items:f,format:`currency`})})}var m=r({name:`DonutChart`,slug:`donut-chart`,category:`dados`,summary:`Gráfico de rosca (ou de pizza) para o painel: a participação de cada parte num total, com o total no miolo, legenda com a porcentagem, dica e a tabela de dados para o leitor de tela.`,thumbnail:(0,d.jsx)(`div`,{className:`w-80 rounded-lg border border-border bg-card p-4`,children:(0,d.jsx)(t,{label:`Vendas por categoria`,size:120,items:f,format:`compact`,animate:!1})}),thumbnailScale:.8,usage:{component:p,codeProps:{label:`"Vendas do mês por categoria"`,items:`salesByCategory`,format:`"currency"`},controls:[{prop:`type`,kind:`segment`,options:[`donut`,`pie`]},{prop:`legend`,kind:`segment`,options:[`end`,`bottom`]},{prop:`legendValues`,kind:`segment`,options:[`percent`,`value`]}]},api:[`DonutChart`],anatomy:{parts:e,labels:{plot:`Área do desenho`,slice:`Fatia`,center:`Miolo`,centerValue:`Número do miolo`,centerLabel:`Texto do miolo`,legend:`Legenda`,legendItem:`Item da legenda`,tooltip:`Dica`,table:`Tabela de dados`,empty:`Vazio`},render:e=>(0,d.jsx)(`div`,{className:`w-full @container`,children:(0,d.jsx)(t,{label:`Vendas do mês por categoria`,size:150,items:f.slice(0,3),format:`compact`,animate:!1,classNames:e})})},guide:{props:[{title:`Partes de um total`,text:"O mínimo é `label` e `items`: cada item traz o `label` da fatia e o `value` (com o dado do app, `getItemLabel` e `getItemValue`). As fatias saem do topo, no sentido horário, na ordem dada: ordene do maior para o menor. O miolo mostra a soma, no `format` pedido, com “Total” embaixo; `centerValue` e `centerLabel` trocam os dois (ou tiram, com `null`). Valor zero, negativo ou ausente não vira fatia.",example:n(`donut-chart-vendas-por-categoria`,{"vendas-por-categoria.tsx":u,"dados.ts":o})},{title:`Legenda, cores e clique`,text:'`legend` é `"end"` (ao lado; desce sozinha quando falta largura), `"bottom"` ou `false`. `legendValues` escolhe o que vai ao lado de cada nome: a participação (`"percent"`, o padrão), o valor (`"value"`) ou nada. A cor de cada fatia vem do `color` do item ou de `getItemColor`; sem eles, da paleta do kit. Passar o ponteiro num item da legenda destaca a fatia. `onItemClick` recebe o item ao clicar numa fatia ou com Enter nela; `itemHref` a torna um link.',example:n(`donut-chart-canais`,{"canais.tsx":a,"dados.ts":o})},{title:`Pizza e tamanho`,text:'`type="pie"` fecha o miolo. `size` é o diâmetro em px (padrão 180) e `thickness`, a espessura do anel da rosca (padrão 15% do diâmetro).',example:n(`donut-chart-pizza`,{"pizza.tsx":l,"dados.ts":o})},{title:`Carregando, vazio e a tabela`,text:"`loading` troca o desenho por um esqueleto, numa região que anuncia o carregamento. Sem itens (ou sem valor acima de zero), aparece o `empty`. A tabela de dados, com o valor, a participação e o total, existe sempre para o leitor de tela; `showTable` a põe à vista.",example:n(`donut-chart-estados`,{"estados.tsx":s,"dados.ts":o})}],examples:[{title:`No painel, com as métricas`,text:"Dentro de um `Card`, ao lado das métricas do mês. Como o cartão vizinho já mostra o total, o miolo fica só com um rótulo curto (`centerValue={null}`). Abaixo de `md` (768px), os cartões empilham; com o cartão estreito, a legenda desce para baixo da rosca.",example:n(`donut-chart-no-painel`,{"no-painel.tsx":c,"dados.ts":o},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Chega à área do desenho (uma parada só).`},{keys:[`→`,`↓`],action:`Vai à próxima fatia; a dica aparece e o valor e a participação são anunciados.`},{keys:[`←`,`↑`],action:`Volta à fatia anterior.`},{keys:[`Home`,`End`],action:`Vai à primeira e à última fatia.`},{keys:[`Enter`,`Espaço`],action:"Ativa a fatia (`onItemClick` ou `itemHref`)."},{keys:[`Esc`],action:`Tira a dica.`}],notes:["A raiz é um grupo com o nome do `label`; a área do desenho é uma imagem com o mesmo nome e a instrução das setas.","A tabela de dados traz cada fatia com o valor e a participação, e o total no rodapé: é o equivalente do gráfico para o leitor de tela. `showTable` a mostra para todos.",`A cor nunca é o único sinal: a legenda nomeia cada fatia e traz a porcentagem, e a dica repete o nome.`,`No movimento reduzido, o desenho aparece sem a entrada.`]},related:[`BarChart`,`LineChart`,`Metric`,`Progress`],whenToUse:`Use para mostrar como um total se divide em poucas partes (até cinco ou seis): vendas por categoria, pedidos por canal.

- Com muitas fatias, ou valores próximos, a comparação pelo ângulo falha: use o **BarChart** deitado.
- Para valores com sinal (negativos), use o **BarChart**.
- Para o andamento de uma meta só, use o **Progress**.`});export{m as default};