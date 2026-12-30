import{n as e,t}from"./feature-CkFedpIv.js";import{t as n}from"./boxes-mTpecnII.js";import{t as r}from"./package-IWyHCJLj.js";import{t as i}from"./truck-jzjsi2RI.js";import{r as a,t as o}from"./define-C6gg7Qwt.js";import{Nn as s}from"./base-ui-DhyQ_J3G.js";var c=`import { Card, Feature, Grid } from "@geminexus/reactify";
import { BoxesIcon, FileTextIcon, PackageIcon } from "lucide-react";

const modules = [
  {
    icon: <PackageIcon aria-hidden />,
    title: "Pedidos",
    description: "Acompanhe cada pedido, da compra à entrega.",
    href: "/recursos/pedidos",
  },
  {
    icon: <BoxesIcon aria-hidden />,
    title: "Estoque",
    description: "Saldo por depósito, inventário e reposição.",
    href: "/recursos/estoque",
  },
  {
    icon: <FileTextIcon aria-hidden />,
    title: "Faturas",
    description: "Emissão, cobrança e conciliação bancária.",
    href: "/recursos/faturas",
  },
];

export default function LinkedFeatures() {
  return (
    <Grid minItemWidth={14} className="w-full">
      {modules.map((module) => (
        // O bloco não tem moldura: o \`Card\` a dá, e o link cobre o cartão todo.
        <Card key={module.title} variant="outlined">
          <Feature {...module} />
        </Card>
      ))}
    </Grid>
  );
}
`,l=`import { Feature } from "@geminexus/reactify";
import { CheckIcon, TruckIcon } from "lucide-react";

const items = [
  "Rotas do dia por entregador",
  "Prova de entrega com foto",
  "Aviso por e-mail e SMS",
];

export default function WithList() {
  return (
    <Feature
      layout="horizontal"
      icon={<TruckIcon aria-hidden />}
      title="Entregas rastreadas"
      description="Do centro de distribuição à porta do cliente, sem ligar para a transportadora."
      className="max-w-md"
    >
      {/* O \`children\` entra abaixo da descrição. */}
      <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0 text-ui text-foreground">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-2">
            <CheckIcon aria-hidden className="size-4 shrink-0 text-primary" />
            {item}
          </li>
        ))}
      </ul>
    </Feature>
  );
}
`,u=`import { Feature, Grid } from "@geminexus/reactify";

const steps = [
  {
    title: "Importe o catálogo",
    description: "Suba a planilha de produtos ou conecte a loja virtual que você já usa.",
  },
  {
    title: "Receba os pedidos",
    description: "Cada venda entra na fila de separação, com o estoque já reservado.",
  },
  {
    title: "Acompanhe a entrega",
    description: "O cliente recebe o rastreio e você vê o que está atrasado.",
  },
];

export default function HowItWorks() {
  return (
    <Grid minItemWidth={14} gap="lg" className="w-full">
      {steps.map((step, index) => (
        <Feature
          key={step.title}
          centered
          color="neutral"
          // O "ícone" é o número do passo: qualquer nó cabe no quadro.
          icon={<span className="text-ui font-semibold tabular-nums">{index + 1}</span>}
          title={step.title}
          description={step.description}
          classNames={{ icon: "rounded-full" }}
        />
      ))}
    </Grid>
  );
}
`,d=`import { Feature, Grid } from "@geminexus/reactify";
import { AlertTriangleIcon, BadgeCheckIcon, ClockIcon, PaletteIcon } from "lucide-react";

export default function Colors() {
  return (
    <Grid minItemWidth={14} maxColumns={2} gap="lg" className="w-full">
      <Feature
        color="success"
        icon={<BadgeCheckIcon aria-hidden />}
        title="Pagamento confirmado"
        description="A baixa da fatura acontece sozinha quando o valor cai na conta."
      />
      <Feature
        color="warning"
        icon={<AlertTriangleIcon aria-hidden />}
        title="Estoque no limite"
        description="O aviso chega quando o saldo cruza o mínimo que você definiu."
      />
      <Feature
        color="info"
        icon={<ClockIcon aria-hidden />}
        title="Prazo à vista"
        description="Cada pedido mostra quanto tempo falta para a data prometida."
      />
      <Feature
        // Uma cor CSS livre: o quadro usa a cor em 14% e o ícone segue o texto.
        color="oklch(0.65 0.2 320)"
        icon={<PaletteIcon aria-hidden />}
        title="Vitrine com a sua marca"
        description="Cores, logo e domínio próprios na página de compra."
      />
    </Grid>
  );
}
`,f=`import { Feature, Grid } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

const delivery = {
  icon: <TruckIcon aria-hidden />,
  title: "Entregas rastreadas",
  description: "Rotas do dia, prova de entrega e aviso ao cliente a cada mudança.",
};

export default function Layouts() {
  return (
    <Grid minItemWidth={14} gap="lg" className="w-full">
      <Feature {...delivery} />
      <Feature {...delivery} centered />
      <Feature {...delivery} layout="horizontal" />
    </Grid>
  );
}
`,p=`import { Feature, Grid } from "@geminexus/reactify";

import { features } from "./recursos";

export default function FeatureGrid() {
  return (
    // #region grade
    <Grid minItemWidth={15} maxColumns={3} gap="lg" className="w-full">
      {features.map((feature) => (
        <Feature key={feature.title} {...feature} />
      ))}
    </Grid>
    // #endregion
  );
}
`,m=`import {
  BoxesIcon,
  FileTextIcon,
  LineChartIcon,
  PackageIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";

export const features = [
  {
    icon: <PackageIcon aria-hidden />,
    title: "Pedidos em um fluxo só",
    description: "Do carrinho à entrega, cada pedido mostra a etapa em que está e quem cuida dela.",
  },
  {
    icon: <BoxesIcon aria-hidden />,
    title: "Estoque que avisa",
    description: "Saldo por depósito e alerta de reposição antes de o produto acabar.",
  },
  {
    icon: <FileTextIcon aria-hidden />,
    title: "Faturas conciliadas",
    description: "Emissão, vencimento e baixa automática quando o pagamento cai.",
  },
  {
    icon: <TruckIcon aria-hidden />,
    title: "Entregas rastreadas",
    description: "Rotas do dia, prova de entrega e aviso ao cliente a cada mudança.",
  },
  {
    icon: <UsersIcon aria-hidden />,
    title: "Clientes com histórico",
    description: "Compras, contatos e preferências de cada cliente numa ficha só.",
  },
  {
    icon: <LineChartIcon aria-hidden />,
    title: "Relatórios prontos",
    description: "Receita, margem e giro por período, sem montar planilha.",
  },
];
`,h=s();function g(e){return(0,h.jsx)(`div`,{className:`w-72 max-w-full`,children:(0,h.jsx)(t,{...e,icon:(0,h.jsx)(i,{"aria-hidden":!0}),title:`Entregas rastreadas`,description:`Cada pedido com o status em tempo real.`})})}var _=o({name:`Feature`,slug:`feature`,category:`apresentacao`,summary:`Um recurso, benefício ou passo: ícone num quadro tonal, título e uma frase. Vários numa grade formam a seção de recursos.`,thumbnail:(0,h.jsxs)(`div`,{className:`grid w-[30rem] grid-cols-3 gap-6`,children:[(0,h.jsx)(t,{icon:(0,h.jsx)(r,{"aria-hidden":!0}),title:`Pedidos`,description:`Do carrinho à entrega.`}),(0,h.jsx)(t,{color:`success`,icon:(0,h.jsx)(n,{"aria-hidden":!0}),title:`Estoque`,description:`Saldo por depósito.`}),(0,h.jsx)(t,{color:`info`,icon:(0,h.jsx)(i,{"aria-hidden":!0}),title:`Entregas`,description:`Rotas e rastreio.`})]}),thumbnailScale:.5,usage:{component:g,codeProps:{icon:`<TruckIcon aria-hidden />`,title:`"Entregas rastreadas"`,description:`"Cada pedido com o status em tempo real."`},controls:[{prop:`layout`,kind:`segment`,options:[`vertical`,`horizontal`]},{prop:`color`,kind:`color`,options:[`primary`,`neutral`,`info`,`success`,`warning`,`danger`],initial:`primary`},{prop:`centered`,kind:`switch`}]},api:[`Feature`],anatomy:{parts:e,labels:{root:`Raiz`,icon:`Quadro do ícone`,body:`Coluna de texto`,title:`Título (h2 a h6)`,description:`Descrição`,link:`Link do título (com href)`},render:e=>(0,h.jsx)(`div`,{className:`w-72 max-w-full`,children:(0,h.jsx)(t,{classNames:e,icon:(0,h.jsx)(i,{"aria-hidden":!0}),title:`Entregas rastreadas`,description:`Cada pedido com o status em tempo real.`})})},guide:{props:[{title:`Numa grade`,text:"O uso mais comum: a lista de recursos numa `Grid`, que põe quantas colunas couberem. O `Feature` não tem moldura nem largura própria: ocupa a célula.",example:a(`feature-grade`,{"grade.tsx":p,"recursos.tsx":m},`wide`)},{title:`Forma e alinhamento`,text:'`layout` é `"vertical"`, `"horizontal"` (padrão `"vertical"`): o ícone em cima ou ao lado do texto. `centered` centra o texto, e só vale no `vertical`. O ícone ao lado serve à lista em uma coluna; o centrado, a poucos itens com frase curta.',example:a(`feature-formas`,{"formas.tsx":f},`wide`)},{title:`Cor do ícone`,text:'`color` pinta o quadro do ícone com um tom do kit ou uma cor CSS livre (padrão `"primary"`). Use o tom pelo significado, não para colorir a grade: uma seção de recursos fica melhor numa cor só.',example:a(`feature-cores`,{"cores.tsx":d},`wide`)},{title:`Com link`,text:"Com `href`, o título vira link (pelo `linkRenderer` do `KitProvider`) e o bloco inteiro fica clicável; no hover, o título ganha o sublinhado e o ícone sobe um pouco. Dentro de um `Card`, a área de clique é o cartão todo.",example:a(`feature-com-link`,{"com-link.tsx":c},`wide`)},{title:`Conteúdo a mais`,text:"O `children` entra abaixo da descrição: uma lista do que o recurso cobre, um selo, um trecho de código.",example:a(`feature-com-lista`,{"com-lista.tsx":l})}],examples:[{title:`Como funciona, em três passos`,text:"O `icon` aceita qualquer nó: aqui, o número do passo, num quadro redondo (`classNames.icon`) e no tom `neutral`. Com `centered`, os três passos leem como uma sequência.",example:a(`feature-como-funciona`,{"como-funciona.tsx":u},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:"Com `href`, leva o foco ao link do título."}],notes:["O título é um heading (`headingLevel`, padrão `3`): um nível abaixo do título da seção em que a grade está.","O quadro do ícone é decorativo (`aria-hidden`): o título diz o que o recurso é.","Com `href`, há um link só, com o título como nome, e a área dele cobre o bloco; o anel de foco aparece em volta do bloco inteiro.","Não ponha outro link nem botão dentro de um `Feature` com `href`: ele ficaria embaixo da área do link."]},related:[`Grid`,`Section`,`Card`],whenToUse:`Use para listar recursos, benefícios ou passos: a seção de recursos de uma página de apresentação, o "como funciona" de uma tela vazia, os módulos de um produto.

- Para o bloco com moldura, mídia e ações, use o **Card** (ou o \`Feature\` dentro dele).
- Para um número com variação, use a **Metric**.
- Para uma lista de itens com ação por linha, use a **List**.`});export{_ as default};