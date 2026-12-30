import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{t}from"./button-CXMxEZHT.js";import{t as n}from"./tour-BTVc30Jj.js";import{Fn as r,Nn as i}from"./base-ui-DhyQ_J3G.js";import{r as a,t as o}from"./define-C6gg7Qwt.js";var s=e(r(),1),c=`import { Tour, toast, type TourStep } from "@geminexus/reactify";

import { OrdersPanel } from "./painel";

const steps: TourStep[] = [
  {
    target: "#tour-lista",
    title: "Os últimos pedidos",
    description: "A lista mostra o que entrou por último. Quer ver um pedido de exemplo?",
    placement: "top",
    // Ações extras do passo, no formato das ações do kit.
    actions: [{ label: "Ver exemplo", onSelect: () => toast("Abrindo o pedido PED-1042") }],
  },
  {
    target: "#tour-novo-pedido",
    title: "Experimente agora",
    description: "Com o passeio aberto, este botão segue clicável: crie um pedido de teste.",
    placement: "start",
    // \`interactive\`: o alvo recebe clique e foco durante o passo.
    interactive: true,
  },
];

export default function TourWithActions() {
  return (
    <>
      <OrdersPanel />
      <Tour steps={steps} defaultOpen />
    </>
  );
}
`,l=`import { Button, Tour, type TourStep } from "@geminexus/reactify";
import { useState } from "react";

import { OrdersPanel } from "./painel";

const steps: TourStep[] = [
  {
    // Sem \`target\`: o cartão abre no centro, para dar as boas-vindas.
    title: "Boas-vindas ao painel de pedidos",
    description: "Em quatro passos você conhece o que mais vai usar por aqui.",
  },
  {
    target: "#tour-metricas",
    title: "O dia em números",
    description: "Pedidos, receita e o que ainda está em separação, atualizados a cada venda.",
  },
  {
    target: "#tour-busca",
    title: "Ache um pedido",
    description: "Busque pelo código ou pelo nome do cliente.",
  },
  {
    target: "#tour-novo-pedido",
    title: "Crie o primeiro pedido",
    description: "O botão fica sempre no topo, em qualquer tela do painel.",
    placement: "start",
  },
];

export default function WelcomeTour() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <OrdersPanel
        actions={
          <Button variant="text" onClick={() => setOpen(true)}>
            Rever o passeio
          </Button>
        }
      />
      {/* O \`key\` recomeça do primeiro passo cada vez que o passeio abre. */}
      <Tour key={String(open)} steps={steps} open={open} onOpenChange={setOpen} />
    </>
  );
}
`,u=`import { Button, Progress, Tour, type TourStep } from "@geminexus/reactify";

import { OrdersPanel } from "./painel";

const steps: TourStep[] = [
  { target: "#tour-metricas", title: "O dia em números" },
  { target: "#tour-busca", title: "Ache um pedido" },
  { target: "#tour-novo-pedido", title: "Crie o primeiro pedido", placement: "start" },
];

export default function TourWithOwnCard() {
  return (
    <>
      <OrdersPanel />
      <Tour
        steps={steps}
        defaultOpen
        slots={{
          // O cartão é seu; a posição, o destaque, o foco e o teclado seguem do kit.
          card: ({ step, index, count, isLast, next, skip }) => (
            <div className="flex flex-col gap-3">
              <Progress textValue="Progresso do passeio" value={index + 1} max={count} />
              <p className="m-0 text-title text-foreground">{step.title}</p>
              <div className="flex justify-end gap-2">
                {!isLast && (
                  <Button variant="text" color="neutral" size="sm" onClick={skip}>
                    Agora não
                  </Button>
                )}
                <Button variant="flat" color="primary" size="sm" onClick={next}>
                  {isLast ? "Entendi" : "Continuar"}
                </Button>
              </div>
            </div>
          ),
        }}
      />
    </>
  );
}
`,d=`import { Button, Card, Grid, Metric, SearchField } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import type { ReactNode } from "react";

/** O painel de pedidos que os passeios mostram: métricas, busca, ação e a lista. */
export function OrdersPanel({ actions }: { actions?: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="m-0 min-w-0 flex-1 basis-40 text-heading text-foreground">
          Pedidos de hoje
        </h2>
        {actions}
        <Button
          id="tour-novo-pedido"
          variant="flat"
          color="primary"
          prependIcon={<PlusIcon aria-hidden />}
        >
          Novo pedido
        </Button>
      </div>
      <Grid id="tour-metricas" minItemWidth="9rem" gap="md">
        <Metric label="Pedidos" value={128} />
        <Metric label="Receita" value={18420.5} format="currency" />
        <Metric label="Em separação" value={14} />
      </Grid>
      <div id="tour-busca">
        <SearchField
          label="Buscar pedidos"
          labelPlacement="hidden"
          placeholder="Código ou cliente"
        />
      </div>
      <Card id="tour-lista" variant="plain" headingLevel={3} title="Últimos pedidos">
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {[
            "PED-1042 · Mercado Bom Preço",
            "PED-1043 · Padaria Estrela",
            "PED-1044 · Farmácia Vida",
          ].map((order) => (
            <li key={order} className="py-2.5 text-body">
              {order}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
`,f=`import { Button, Tour, type TourStep } from "@geminexus/reactify";
import { useState } from "react";

import { OrdersPanel } from "./painel";

const STORAGE_KEY = "docs-tour-pedidos-v1";

const steps: TourStep[] = [
  { title: "Novidades do painel", description: "Duas mudanças desde a sua última visita." },
  {
    target: "#tour-busca",
    title: "Busca por cliente",
    description: "Agora a busca acha também pelo nome do cliente.",
  },
];

export default function FirstVisitTour() {
  // O \`key\` remonta o passeio depois de "esquecer": ele lê a chave ao montar.
  const [visit, setVisit] = useState(0);
  return (
    <>
      <OrdersPanel
        actions={
          <Button
            variant="text"
            onClick={() => {
              window.localStorage.removeItem(STORAGE_KEY);
              setVisit((current) => current + 1);
            }}
          >
            Esquecer e mostrar de novo
          </Button>
        }
      />
      {/* Com \`storageKey\`, o \`defaultOpen\` só abre para quem ainda não viu:
          conclua ou pule e recarregue o exemplo. */}
      <Tour key={visit} steps={steps} defaultOpen storageKey={STORAGE_KEY} />
    </>
  );
}
`,p=i(),m=[{title:`Boas-vindas ao painel`,description:`Em dois passos você conhece o que mais vai usar.`},{target:`#uso-novo-pedido`,title:`Crie o primeiro pedido`,description:`O botão fica sempre no topo do painel.`}];function h(e){let[r,i]=(0,s.useState)(!1);return(0,p.jsxs)(`div`,{className:`flex flex-col items-center gap-4`,children:[(0,p.jsx)(t,{id:`uso-novo-pedido`,variant:`flat`,color:`primary`,children:`Novo pedido`}),(0,p.jsx)(t,{variant:`outlined`,onClick:()=>i(!0),children:`Começar o passeio`}),(0,p.jsx)(n,{...e,steps:m,open:r,onOpenChange:i},String(r))]})}var g=o({name:`Tour`,slug:`tour`,category:`contencao`,summary:`O passeio guiado de boas-vindas: cada passo destaca uma parte da tela e explica o que ela faz, com Voltar, Próximo e Pular.`,thumbnail:(0,p.jsxs)(`div`,{className:`flex w-72 flex-col gap-3 rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg`,children:[(0,p.jsx)(`p`,{className:`m-0 text-title`,children:`Crie o primeiro pedido`}),(0,p.jsx)(`p`,{className:`m-0 text-meta text-muted-foreground`,children:`O botão fica sempre no topo do painel.`}),(0,p.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,p.jsx)(`span`,{className:`text-meta text-muted-foreground tabular-nums`,children:`2 de 4`}),(0,p.jsx)(`span`,{className:`ms-auto rounded-md bg-primary px-3 py-1 text-meta text-primary-foreground`,children:`Próximo`})]})]}),thumbnailScale:.8,usage:{component:h,codeProps:{steps:`steps`,defaultOpen:`true`},controls:[{prop:`interactive`,kind:`switch`}]},api:[`Tour`],guide:{props:[{title:`Passos, alvo e lado do cartão`,text:"Cada passo tem `title`, `description` e o `target`: um seletor CSS, um `ref` ou uma função que devolve o elemento. Sem `target`, o cartão abre no centro da tela (a abertura e o fim). `placement` pede um lado do alvo (`bottom` é o padrão); sem espaço, o kit troca de lado e nunca deixa o cartão sair da tela. O alvo fora da vista é rolado até ela, e o alvo que não está na tela é pulado, com aviso no console em desenvolvimento. Aberto e passo são controlados (`open`, `step`) ou não (`defaultOpen`, `defaultStep`).",example:a(`tour-boas-vindas`,{"boas-vindas.tsx":l,"painel.tsx":d},`wide`)},{title:`Ação extra e alvo clicável`,text:"`actions` põe ações do passo antes de Voltar e Próximo, no formato das ações do kit (`onSelect`, `href`, `dialog`). Por padrão o alvo fica à vista, mas só o cartão recebe clique e foco; com `interactive` (no passo ou no `Tour` inteiro), o alvo segue vivo: serve ao passo que pede para a pessoa experimentar.",example:a(`tour-acao-e-alvo-clicavel`,{"acao-e-alvo-clicavel.tsx":c,"painel.tsx":d},`wide`)},{title:`Só na primeira visita`,text:"Com `storageKey`, o kit grava a chave no `localStorage` quando a pessoa conclui ou pula, e o `defaultOpen` deixa de abrir o passeio nas visitas seguintes. Troque a chave (`…-v2`) quando o passeio mudar e quiser mostrá-lo de novo a todos; para reabrir a pedido (“Rever o passeio”), use o `open` controlado. `onFinish` e `onSkip` dizem como a pessoa saiu.",example:a(`tour-so-na-primeira-visita`,{"so-na-primeira-visita.tsx":f,"painel.tsx":d},`wide`)},{title:`Cartão próprio`,text:"`slots.card` troca o conteúdo do cartão e recebe o passo, a posição e as funções que andam pelo passeio (`next`, `previous`, `goTo`, `skip`, `finish`), além do `renderDefault`. A posição, o destaque, o foco preso e o teclado continuam do kit. `classNames` alcança cada parte, e `padding` é a folga do contorno em volta do alvo.",example:a(`tour-cartao-proprio`,{"cartao-proprio.tsx":u,"painel.tsx":d},`wide`)}],examples:[]},a11y:{keys:[{keys:[`→`,`←`],action:`Próximo passo e passo anterior (fora de um campo de texto).`},{keys:[`Esc`],action:`Pula o passeio e devolve o foco a onde ele estava.`},{keys:[`Tab`],action:`Anda pelos botões do cartão; o foco não sai dele.`}],notes:[`O cartão é um diálogo com o título do passo como nome; a posição e o título de cada passo são anunciados ao leitor de tela na troca.`,"O foco fica preso no cartão e volta de onde saiu ao fechar. Com `interactive`, o alvo também recebe foco e clique.",`O destaque não depende só de cor: o resto da tela escurece e o alvo ganha um contorno.`,`Em tela estreita (abaixo de 480px), o cartão vira folha presa à borda oposta ao alvo, para não cobrir o que mostra.`,`O cartão e o recorte se movem sem animação com movimento reduzido.`]},related:[`Popover`,`Dialog`,`Stepper`],whenToUse:`Use para apresentar uma tela a quem chega pela primeira vez, ou uma novidade a quem já usa, em poucos passos.

- Para explicar um controle só, use o **Tooltip** ou o \`hint\` do campo.
- Para um fluxo que a pessoa precisa concluir (cadastro, configuração inicial), use o **Stepper** ou o \`FormDialog\` com etapas.
- Mais de cinco ou seis passos cansam: corte, ou divida em passeios por tela.`});export{g as default};