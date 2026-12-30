import{t as e}from"./button-CXMxEZHT.js";import{n as t,t as n}from"./section-C5_Y96bX.js";import{r,t as i}from"./define-C6gg7Qwt.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`import { Button, Section } from "@geminexus/reactify";

export default function SectionHeader() {
  return (
    <Section
      id="estoque"
      eyebrow="Estoque"
      title="Produtos perto do fim"
      description="Itens com menos de 10 unidades no Depósito Sul. Reponha antes do fim de semana."
      spacing="sm"
      actions={
        <>
          <Button variant="outlined">Exportar</Button>
          <Button variant="flat" color="primary">
            Repor estoque
          </Button>
        </>
      }
    />
  );
}
`,s=`import { Card, Grid, Section } from "@geminexus/reactify";
import { BellRingIcon, InboxIcon, TruckIcon } from "lucide-react";

const resources = [
  {
    id: "pedidos",
    icon: <InboxIcon aria-hidden />,
    title: "Pedidos num lugar só",
    text: "Loja virtual, marketplace e balcão entram na mesma fila.",
  },
  {
    id: "estoque",
    icon: <BellRingIcon aria-hidden />,
    title: "Estoque que avisa",
    text: "O alerta chega antes de o produto acabar.",
  },
  {
    id: "entrega",
    icon: <TruckIcon aria-hidden />,
    title: "Entrega rastreada",
    text: "O cliente acompanha cada etapa sem precisar ligar.",
  },
];

export default function CenteredHeader() {
  return (
    <Section
      id="recursos"
      eyebrow="Recursos"
      title="Tudo o que a loja precisa, sem planilha"
      description="Pedidos, estoque e entregas na mesma tela, do balcão ao depósito."
      align="center"
      spacing="md"
    >
      <Grid minItemWidth={13}>
        {resources.map((resource) => (
          <Card key={resource.id} variant="tonal" title={resource.title}>
            <span className="text-primary [&_svg]:size-5">{resource.icon}</span>
            <p className="text-body text-muted-foreground">{resource.text}</p>
          </Card>
        ))}
      </Grid>
    </Section>
  );
}
`,c=`import { Button, Section } from "@geminexus/reactify";

export default function FinalCall() {
  return (
    // #region chamada
    <Section
      id="comecar"
      tone="inverse"
      align="center"
      title="Comece a vender hoje"
      description="Crie a conta em dois minutos e cadastre os primeiros produtos sem pagar nada."
      actions={
        <>
          <Button href="/criar-conta" variant="flat" color="primary" size="lg">
            Criar conta grátis
          </Button>
          <Button href="/contato" variant="outlined" size="lg">
            Falar com vendas
          </Button>
        </>
      }
    />
    // #endregion
  );
}
`,l=`export interface Order {
  id: string;
  customer: string;
  status: "Em transporte" | "Separado" | "Entregue";
  tone: "progress" | "info" | "success";
  total: number;
}

export const orders: Order[] = [
  {
    id: "4827",
    customer: "Empório Vida Plena",
    status: "Em transporte",
    tone: "progress",
    total: 1284,
  },
  { id: "4826", customer: "Livraria do Bairro", status: "Separado", tone: "info", total: 412.9 },
  { id: "4825", customer: "Café Aurora", status: "Entregue", tone: "success", total: 89.7 },
];
`,u=`import { Button, Card, Grid, Section, useFormat } from "@geminexus/reactify";

import { orders } from "./orders";

const steps = [
  {
    id: "cadastro",
    title: "1. Cadastre os produtos",
    text: "Importe a planilha ou cadastre um a um.",
  },
  { id: "venda", title: "2. Receba os pedidos", text: "Cada canal de venda cai na mesma fila." },
  {
    id: "envio",
    title: "3. Despache",
    text: "A etiqueta sai pronta e o cliente recebe o rastreio.",
  },
];

export default function LandingSections() {
  const { formatNumber } = useFormat();
  return (
    <div className="w-full">
      <Section
        id="como-funciona"
        eyebrow="Como funciona"
        title="Da vitrine à entrega em três passos"
        align="center"
        spacing="md"
      >
        <Grid minItemWidth={13}>
          {steps.map((step) => (
            <Card key={step.id} title={step.title}>
              <p className="text-body text-muted-foreground">{step.text}</p>
            </Card>
          ))}
        </Grid>
      </Section>
      {/* A faixa suave separa da vizinha sem fio. */}
      <Section
        id="ao-vivo"
        tone="muted"
        spacing="md"
        eyebrow="Ao vivo"
        title="Pedidos chegando agora"
        description="Uma amostra da fila de uma loja de demonstração."
        actions={<Button variant="outlined">Abrir a demonstração</Button>}
      >
        <Grid minItemWidth={13}>
          {orders.map((order) => (
            <Card key={order.id} title={\`Pedido #\${order.id}\`} subtitle={order.customer}>
              <div className="flex items-baseline justify-between gap-3 text-ui">
                <span className="text-muted-foreground">{order.status}</span>
                <span className="font-semibold tabular-nums">
                  {formatNumber("currency", order.total)}
                </span>
              </div>
            </Card>
          ))}
        </Grid>
      </Section>
      <Section
        id="criar-conta"
        tone="inverse"
        align="center"
        spacing="md"
        title="Pronto para a primeira venda?"
        description="Sem cartão de crédito e sem prazo de teste."
        actions={
          <Button variant="flat" color="primary" size="lg">
            Criar conta grátis
          </Button>
        }
      />
    </div>
  );
}
`,d=`import { Button, Card, Chip, Grid, Section, useFormat } from "@geminexus/reactify";
import { ArrowRightIcon } from "lucide-react";

import { orders } from "./orders";

export default function RecentOrders() {
  const { formatNumber } = useFormat();
  return (
    // #region secao
    <Section
      id="pedidos-recentes"
      title="Pedidos recentes"
      description="Os três últimos pedidos da loja."
      spacing="sm"
      actions={
        <Button
          href="/pedidos"
          variant="text"
          color="primary"
          appendIcon={<ArrowRightIcon aria-hidden />}
        >
          Ver todos
        </Button>
      }
    >
      <Grid minItemWidth={14}>
        {orders.map((order) => (
          <Card
            key={order.id}
            title={\`Pedido #\${order.id}\`}
            subtitle={order.customer}
            href={\`/pedidos/\${order.id}\`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Chip variant="tonal" color={order.tone} density="compact">
                {order.status}
              </Chip>
              <span className="text-title tabular-nums">
                {formatNumber("currency", order.total)}
              </span>
            </div>
          </Card>
        ))}
      </Grid>
    </Section>
    // #endregion
  );
}
`,f=`import { Section } from "@geminexus/reactify";

export default function SpacingAndWidth() {
  return (
    <div className="w-full">
      <Section
        tone="muted"
        spacing="sm"
        width="narrow"
        title="Política de troca"
        description="Largura de leitura (narrow) e respiro curto (sm): um bloco de texto no meio da página."
      >
        <p className="text-body text-pretty">
          A troca pode ser pedida em até 30 dias depois da entrega, pela página do pedido. A
          primeira troca tem frete grátis; nas seguintes, o frete de volta fica com quem compra.
        </p>
      </Section>
      <Section
        spacing="lg"
        width="full"
        title="Lojas parceiras"
        description="Largura toda (full) e respiro longo (lg): a faixa que abre uma parte nova da página."
      >
        <div className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-ui text-muted-foreground">
          O conteúdo vai de uma borda à outra.
        </div>
      </Section>
    </div>
  );
}
`,p=`import { Section } from "@geminexus/reactify";

const tones = [
  { tone: "plain", text: "O fundo da página: a faixa de conteúdo comum." },
  { tone: "muted", text: "A faixa suave, que alterna com as vizinhas e separa sem fio." },
  { tone: "inverse", text: "A faixa invertida, para a chamada que fecha a página." },
] as const;

export default function SectionTones() {
  return (
    <div className="w-full">
      {tones.map(({ tone, text }) => (
        <Section
          key={tone}
          tone={tone}
          spacing="sm"
          eyebrow={tone}
          title="Entrega em todo o país"
          description={text}
        />
      ))}
    </div>
  );
}
`,m=a();function h(t){return(0,m.jsx)(n,{...t,eyebrow:`Recursos`,title:`Tudo o que a loja precisa`,description:`Pedidos, estoque e entregas na mesma tela.`,actions:(0,m.jsx)(e,{variant:`flat`,color:`primary`,children:`Criar conta`})})}var g=i({name:`Section`,slug:`section`,category:`casca`,summary:`Faixa de página com rótulo, título, descrição, ações e conteúdo, no respiro e na largura certos: o bloco de uma página de apresentação ou de uma página longa de app.`,thumbnail:(0,m.jsx)(`div`,{className:`w-96`,children:(0,m.jsx)(n,{tone:`muted`,spacing:`sm`,align:`center`,eyebrow:`Recursos`,title:`Tudo o que a loja precisa`,description:`Pedidos, estoque e entregas na mesma tela.`,className:`rounded-lg`})}),thumbnailScale:.6,usage:{component:h,codeProps:{eyebrow:`"Recursos"`,title:`"Tudo o que a loja precisa"`,description:`"Pedidos, estoque e entregas na mesma tela."`,actions:`<Button>Criar conta</Button>`},controls:[{prop:`align`,kind:`segment`,options:[`start`,`center`]},{prop:`tone`,kind:`segment`,options:[`plain`,`muted`,`inverse`]},{prop:`spacing`,kind:`segment`,options:[`none`,`sm`,`md`,`lg`],initial:`md`}]},api:[`Section`],anatomy:{parts:t,labels:{root:`Raiz (a faixa)`,container:`Contêiner da largura`,header:`Cabeçalho`,eyebrow:`Rótulo`,title:`Título (h1 a h6)`,description:`Descrição`,actions:`Ações`,content:`Conteúdo`},render:t=>(0,m.jsx)(n,{spacing:`sm`,eyebrow:`Estoque`,title:`Produtos perto do fim`,description:`Itens com menos de 10 unidades.`,actions:(0,m.jsx)(e,{variant:`outlined`,children:`Exportar`}),classNames:t,children:(0,m.jsx)(`div`,{className:`rounded-md bg-muted px-3 py-6 text-center text-ui text-muted-foreground`,children:`Conteúdo`})})},guide:{props:[{title:`Cabeçalho`,text:"`eyebrow`, `title`, `description` e `actions` são todos opcionais; sem nenhum, a seção é só a faixa com o conteúdo. Com largura (a partir de `md`, medido na própria seção), as ações ficam à direita do texto, alinhadas pela base; abaixo disso, descem para baixo dele. Troque a largura do quadro para Celular.",example:r(`section-cabecalho`,{"cabecalho.tsx":o},{layout:`app`,height:`content`})},{title:`Alinhamento`,text:'`align` é `"start"`, `"center"` (padrão `"start"`). Centrado, o rótulo, o título, a descrição e as ações formam uma coluna no meio; o conteúdo segue na largura toda.',example:r(`section-centrado`,{"centrado.tsx":s},{layout:`app`,height:`content`})},{title:`Tom`,text:'`tone` é `"plain"`, `"muted"`, `"inverse"` (padrão `"plain"`): o fundo da página, a faixa suave que alterna com as vizinhas, ou a faixa invertida (escura no tema claro, clara no escuro).',example:r(`section-tons`,{"tons.tsx":p},{layout:`app`,height:`content`})},{title:`Respiro e largura`,text:'`spacing` é o respiro em cima e embaixo: `"none"`, `"sm"`, `"md"`, `"lg"` (padrão `"lg"`); em `md` e `lg` ele cresce quando a seção passa de 768px. `width` é a largura do conteúdo, a mesma do `Container` (padrão `"contained"`).',example:r(`section-respiro-e-largura`,{"respiro-e-largura.tsx":f},{layout:`app`,height:`content`})}],examples:[{title:`Seção de uma página de app`,text:"Título, um Ver todos nas ações e a grade de cartões no conteúdo. Com `id`, a seção vira uma região com o nome do título, e o leitor de tela salta direto a ela.",example:r(`section-pedidos-recentes`,{"pedidos-recentes.tsx":d,"orders.ts":l},{layout:`app`,height:`content`})},{title:`Chamada final`,text:"A faixa `inverse`, centrada, fecha a página com uma frase e dois botões: o principal em `flat` e o secundário em `outlined`.",example:r(`section-chamada-final`,{"chamada-final.tsx":c},{layout:`app`,height:`content`})},{title:`Faixas de uma página de apresentação`,text:"Três seções empilhadas, alternando o tom: a página ganha ritmo sem fio nem cartão em volta. Cada uma tem o próprio `id` e um `h2`.",example:r(`section-pagina`,{"pagina.tsx":u,"orders.ts":l},{layout:`app`,height:`fill`})}]},a11y:{notes:["A raiz é um `<section>`. Com `id` e `title`, ela leva o título como nome (`aria-labelledby`) e vira uma região que o leitor de tela lista; sem `id`, passe `aria-label` ou `aria-labelledby` você mesmo.","O título sai num heading de nível `2` por padrão. Ajuste `headingLevel` à página: `1` só na faixa que abre a página, e um nível abaixo do título de onde a seção está.","O rótulo (`eyebrow`) é texto comum antes do título, não um heading.","Os tons trocam os papéis de cor só dentro da faixa; confira o contraste do que você põe no `inverse` (uma cor livre, uma imagem)."]},related:[`Grid`,`Page`,`Card`,`Hero`],whenToUse:`Use para dividir uma página em faixas com título: recursos, preços, depoimentos e chamada final numa página de apresentação; blocos de uma página longa de app.

- Para o título e as ações da página inteira, use a **Page**.
- Para um bloco com moldura dentro de uma tela, use o **Card**.
- Para a faixa que abre a página, com título grande e mídia, use o **Hero**.
- Não aninhe seções: dentro de uma, organize com **Grid**, **Row** e **Stack**.`});export{g as default};