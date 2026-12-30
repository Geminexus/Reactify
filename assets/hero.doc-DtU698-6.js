import{t as e}from"./button-CXMxEZHT.js";import{t}from"./chip-CztsuKVE.js";import{n,t as r}from"./hero-B4_xOeUJ.js";import{r as i,t as a}from"./define-C6gg7Qwt.js";import{t as o}from"./painel-gyezVjWI.js";import{Nn as s}from"./base-ui-DhyQ_J3G.js";var c=`import { Button, Card, Hero } from "@geminexus/reactify";
import { CheckCircle2Icon, CircleIcon } from "lucide-react";

const steps = [
  { label: "Criar a conta da loja", done: true },
  { label: "Cadastrar o primeiro produto", done: true },
  { label: "Conectar a forma de pagamento", done: false },
  { label: "Receber o primeiro pedido", done: false },
];

export default function Welcome() {
  return (
    <Hero
      // Dentro do app, o título da tela é de outro nível e a faixa é mais baixa.
      headingLevel={2}
      layout="split"
      backdrop="dots"
      eyebrow="Primeiros passos"
      title="Falta pouco para a primeira venda, Marina"
      description="Conecte uma forma de pagamento e a loja já pode receber pedidos."
      actions={
        <>
          <Button variant="flat" color="primary" href="/configuracoes/pagamento">
            Conectar pagamento
          </Button>
          <Button variant="text" href="/ajuda/primeiros-passos">
            Ler o guia
          </Button>
        </>
      }
      classNames={{ container: "py-12", title: "text-section" }}
      media={
        <Card variant="outlined" title="2 de 4 etapas" headingLevel={3}>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {steps.map((step) => (
              <li key={step.label} className="flex items-center gap-2.5 text-ui">
                {step.done ? (
                  <CheckCircle2Icon aria-hidden className="size-4 shrink-0 text-primary" />
                ) : (
                  <CircleIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                )}
                <span
                  className={step.done ? "text-muted-foreground line-through" : "text-foreground"}
                >
                  <span className="sr-only">{step.done ? "Feito: " : "A fazer: "}</span>
                  {step.label}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      }
    />
  );
}
`,l=`import { Button, Chip, Hero } from "@geminexus/reactify";
import { ArrowRightIcon, SparklesIcon } from "lucide-react";

import { SalesPanel } from "./painel";

export default function CenteredHero() {
  return (
    // #region hero
    <Hero
      headingLevel={2}
      backdrop="glow"
      eyebrow={
        <Chip variant="tonal" color="primary" prependIcon={<SparklesIcon aria-hidden />}>
          Novo: conciliação de faturas
        </Chip>
      }
      title="Venda mais, com menos planilha"
      description="Pedidos, estoque e faturas da sua loja num só lugar, do primeiro clique à entrega."
      actions={
        <>
          <Button
            variant="flat"
            color="primary"
            size="lg"
            href="/cadastro"
            appendIcon={<ArrowRightIcon aria-hidden />}
          >
            Começar grátis
          </Button>
          <Button variant="outlined" size="lg" href="/demonstracao">
            Ver demonstração
          </Button>
        </>
      }
      note="14 dias grátis. Sem cartão de crédito."
      media={<SalesPanel />}
      classNames={{ media: "max-w-2xl" }}
    />
    // #endregion
  );
}
`,u=`import { Hero, Stack } from "@geminexus/reactify";

const backdrops = [
  {
    backdrop: "grid",
    title: "Malha de fios",
    text: "Passa a ideia de precisão: painéis, relatórios.",
  },
  { backdrop: "dots", title: "Pontos", text: "Mais leve que a malha, para páginas de texto." },
  { backdrop: "glow", title: "Clarão", text: "A cor primária no topo, para o lançamento." },
] as const;

export default function Backdrops() {
  return (
    <Stack gap="md" className="w-full">
      {backdrops.map((item) => (
        <Hero
          key={item.backdrop}
          headingLevel={3}
          backdrop={item.backdrop}
          eyebrow={\`backdrop="\${item.backdrop}"\`}
          title={item.title}
          description={item.text}
          className="rounded-xl border border-border"
          // Um quadro de amostra: menos respiro e título menor que o da página.
          classNames={{ container: "py-12", title: "text-section" }}
        />
      ))}
    </Stack>
  );
}
`,d=`import { Button, Hero } from "@geminexus/reactify";

import { SalesPanel } from "./painel";

export default function SplitHero() {
  return (
    <Hero
      headingLevel={2}
      layout="split"
      backdrop="grid"
      eyebrow="Gestão para lojas"
      title="O dia da loja inteiro numa tela"
      description="Acompanhe a receita, os pedidos em separação e as entregas atrasadas sem trocar de aba."
      actions={
        <>
          <Button variant="flat" color="primary" size="lg" href="/cadastro">
            Criar minha conta
          </Button>
          <Button variant="text" size="lg" href="/precos">
            Ver preços
          </Button>
        </>
      }
      note="Mais de 2.400 lojas usam todos os dias."
      media={<SalesPanel />}
    />
  );
}
`,f=`import { Card, Chip, Metric } from "@geminexus/reactify";

const revenuePerDay = [3120, 3480, 3310, 3890, 4020, 3760, 4310, 4480, 4250, 4690, 4820, 5140];

const recentOrders = [
  { id: "#4821", customer: "Marina Duarte", total: "R$ 389,90", status: "Pago", color: "success" },
  {
    id: "#4820",
    customer: "Otávio Lima",
    total: "R$ 1.240,00",
    status: "Separando",
    color: "progress",
  },
  {
    id: "#4819",
    customer: "Lia Prado",
    total: "R$ 612,50",
    status: "Enviado",
    color: "info",
  },
] as const;

/** A "captura do produto": o painel de vendas da loja, desenhado com peças do kit. */
export function SalesPanel() {
  return (
    <Card variant="outlined" className="w-full text-start shadow-lg">
      <Metric
        size="lg"
        label="Receita de hoje"
        value={5140}
        format="currency"
        delta={{ value: 0.12, format: "percent", label: "vs. ontem", goodWhen: "up" }}
        sparkline={revenuePerDay}
      />
      <ul className="m-0 mt-4 flex list-none flex-col divide-y divide-border border-t border-border p-0">
        {recentOrders.map((order) => (
          <li key={order.id} className="flex items-center gap-3 py-2.5 text-ui">
            <span className="min-w-0 flex-1 whitespace-nowrap text-foreground">
              {order.customer}
            </span>
            <span className="text-muted-foreground tabular-nums">{order.total}</span>
            <Chip variant="tonal" color={order.color} density="compact">
              {order.status}
            </Chip>
          </li>
        ))}
      </ul>
    </Card>
  );
}
`,p=`import { Button, Hero } from "@geminexus/reactify";

export default function TextOnlyHero() {
  return (
    <Hero
      headingLevel={2}
      width="narrow"
      eyebrow="Preços"
      title="Um plano para cada fase da loja"
      description="Comece de graça e mude de plano quando o volume pedir. Sem fidelidade."
      actions={
        <Button variant="flat" color="primary" size="lg" href="/precos#planos">
          Comparar planos
        </Button>
      }
    />
  );
}
`,m=s();function h(t){return(0,m.jsx)(r,{...t,headingLevel:2,className:`rounded-xl border border-border`,classNames:{container:`py-12`,title:`text-section`},eyebrow:`Gestão para lojas`,title:`Venda mais, com menos planilha`,description:`Pedidos, estoque e faturas num só lugar.`,actions:(0,m.jsx)(e,{variant:`flat`,color:`primary`,href:`/cadastro`,children:`Começar grátis`})})}var g=a({name:`Hero`,slug:`hero`,category:`apresentacao`,summary:`A abertura de uma página de apresentação: rótulo, título grande, descrição, ações e a mídia, centrados ou lado a lado, com um desenho de fundo opcional.`,thumbnail:(0,m.jsx)(r,{headingLevel:3,backdrop:`grid`,className:`w-[34rem] rounded-xl border border-border`,classNames:{container:`py-10`,title:`text-section`},eyebrow:(0,m.jsx)(t,{variant:`tonal`,color:`primary`,density:`compact`,children:`Novo`}),title:`Venda mais, com menos planilha`,description:`Pedidos, estoque e faturas num só lugar.`,actions:(0,m.jsxs)(m.Fragment,{children:[(0,m.jsx)(e,{variant:`flat`,color:`primary`,children:`Começar grátis`}),(0,m.jsx)(e,{variant:`outlined`,children:`Ver demonstração`})]})}),thumbnailScale:.45,usage:{component:h,codeProps:{eyebrow:`"Gestão para lojas"`,title:`"Venda mais, com menos planilha"`,description:`"Pedidos, estoque e faturas num só lugar."`,actions:`<Button variant="flat" color="primary" href="/cadastro">Começar grátis</Button>`},controls:[{prop:`layout`,kind:`segment`,options:[`center`,`split`]},{prop:`backdrop`,kind:`segment`,options:[`none`,`grid`,`dots`,`glow`],initial:`grid`},{prop:`media`,kind:`switch`,on:{value:(0,m.jsx)(o,{}),code:`<SalesPanel />`}}]},api:[`Hero`],anatomy:{parts:n,labels:{root:`Raiz (section)`,backdrop:`Desenho de fundo`,container:`Contêiner de largura`,body:`Coluna de texto`,eyebrow:`Rótulo`,title:`Título (h1 a h3)`,description:`Descrição`,actions:`Ações`,note:`Nota`,media:`Mídia`},render:t=>(0,m.jsx)(r,{headingLevel:2,layout:`split`,backdrop:`dots`,classNames:{...t,container:`py-10 ${t.container??``}`,title:`text-section ${t.title??``}`},eyebrow:`Gestão para lojas`,title:`Venda mais, com menos planilha`,description:`Pedidos, estoque e faturas num só lugar.`,actions:(0,m.jsx)(e,{variant:`flat`,color:`primary`,children:`Começar grátis`}),note:`14 dias grátis.`,media:(0,m.jsx)(`div`,{className:`h-40 rounded-lg bg-muted`})})},guide:{props:[{title:`Centrado`,text:'`layout` é `"center"`, `"split"` (padrão `"center"`). No centrado, o texto fica no meio e a `media` vem embaixo. `eyebrow` recebe um texto ou um nó (um `Chip` de novidade), `actions` leva a ação principal e, no máximo, uma secundária, e `note` é a linha pequena que tira a última objeção.',example:i(`hero-centrado`,{"centrado.tsx":l,"painel.tsx":f},{layout:`app`,height:`content`})},{title:`Lado a lado`,text:'`layout="split"` põe o texto à esquerda e a mídia à direita, com a mesma largura. Quando o contêiner estreita (abaixo do breakpoint `lg` do contêiner, 1024px), a mídia desce para baixo do texto: veja no Tablet e no Celular, pela barra do exemplo.',example:i(`hero-lado-a-lado`,{"lado-a-lado.tsx":d,"painel.tsx":f},{layout:`app`,height:`content`})},{title:`Desenho de fundo`,text:'`backdrop` é `"none"`, `"grid"`, `"dots"`, `"glow"` (padrão `"none"`). Os três usam só os tokens do tema, somem para as bordas e são decorativos: ficam fora do leitor de tela. Um por página.',example:i(`hero-fundos`,{"fundos.tsx":u},`wide`)},{title:`Só texto e largura`,text:'Sem `media`, o `Hero` é a abertura de uma página interna (preços, contato). `width` é a largura do conteúdo, a mesma do `Container`: `"full"`, `"contained"`, `"narrow"` (padrão `"contained"`).',example:i(`hero-so-texto`,{"so-texto.tsx":p},`wide`)}],examples:[{title:`Boas-vindas dentro do app`,text:"O `Hero` também abre uma tela do app: os primeiros passos de uma conta nova. O título desce para `h2` (`headingLevel`), e `classNames` reduz o respiro (`container`) e o tamanho do título (`title`) para a escala de uma tela de trabalho. A mídia é um `Card` com as etapas.",example:i(`hero-boas-vindas`,{"boas-vindas.tsx":c},{layout:`app`,height:`content`})}]},a11y:{notes:["O título é o `h1` da página por padrão (`headingLevel`, padrão `1`). Com outro `h1` na tela (a `Page` de um app), passe 2 ou 3.","O desenho de fundo é decorativo (`aria-hidden`) e não recebe clique.",`A ordem de leitura é a da tela: rótulo, título, descrição, ações, nota e mídia. No lado a lado empilhado, o texto vem antes da mídia.`,"A mídia é conteúdo do app: imagem leva `alt`, e peça viva que só ilustra pode ficar fora do Tab."]},related:[`Section`,`Feature`,`Reveal`],whenToUse:`Use para abrir uma página de apresentação, uma página interna de marketing (preços, contato) ou a tela de boas-vindas de um app.

- Para as faixas seguintes da página (recursos, preços, chamada final), use a **Section**.
- Para o cabeçalho de uma tela de trabalho, com título e ações, use a **Page**.
- Para uma tela sem dados, com uma ação, use o vazio do **QueryState**.`});export{g as default};