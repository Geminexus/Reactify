import{n as e,t}from"./timeline-CG3dCpc4.js";import{t as n}from"./truck-jzjsi2RI.js";import{r,t as i}from"./define-C6gg7Qwt.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`import {
  Avatar,
  Button,
  Card,
  RelativeTime,
  Timeline,
  type TimelineItem,
} from "@geminexus/reactify";
import { FileTextIcon, MessageSquareIcon, ShoppingCartIcon, UserPlusIcon } from "lucide-react";

// No app, o \`now\` não é passado: a peça usa o relógio e se atualiza sozinha.
// Aqui ele é fixo, para o exemplo desenhar sempre o mesmo texto.
const now = Date.parse("2026-03-21T15:00:00-03:00");
const ago = (iso: string) => <RelativeTime value={iso} now={now} length="short" />;

const activity: TimelineItem[] = [
  {
    id: "comentario",
    title: "Marina Duarte comentou no pedido #4827",
    time: ago("2026-03-21T14:35:00-03:00"),
    icon: <MessageSquareIcon aria-hidden />,
    // #region conteudo
    content: (
      <Card variant="tonal" density="compact">
        <p className="text-body text-pretty">
          A caixa chegou amassada, mas os produtos estão inteiros. Podem seguir com o próximo
          pedido.
        </p>
      </Card>
    ),
    // #endregion
  },
  {
    id: "fatura",
    title: "Fatura F-2310 paga",
    time: ago("2026-03-20T10:12:00-03:00"),
    description: "R$ 1.284,00, por boleto.",
    icon: <FileTextIcon aria-hidden />,
    color: "success",
    content: (
      <Button variant="outlined" size="sm">
        Baixar recibo
      </Button>
    ),
  },
  {
    id: "pedido",
    title: "Pedido #4827 criado",
    time: ago("2026-03-12T09:10:00-03:00"),
    description: "3 produtos, pela loja virtual.",
    icon: <ShoppingCartIcon aria-hidden />,
  },
  {
    id: "cadastro",
    title: "Cliente cadastrado",
    time: ago("2025-11-04T16:20:00-03:00"),
    description: "Por Ana Souza, do time de vendas.",
    icon: <UserPlusIcon aria-hidden />,
    color: "neutral",
  },
];

export default function CustomerActivity() {
  return (
    <Card title="Atividade" subtitle="Empório Vida Plena" className="w-full max-w-lg">
      <Timeline items={activity} />
    </Card>
  );
}
`,s=`import { Timeline, type TimelineItem } from "@geminexus/reactify";

const invoice: TimelineItem[] = [
  { id: "emitida", title: "Fatura F-2310 emitida", time: "01/03" },
  { id: "lembrete", title: "Lembrete enviado por e-mail", time: "08/03" },
  // O tom do ponto vence o da linha.
  { id: "vencida", title: "Fatura vencida", time: "10/03", color: "danger" },
  { id: "paga", title: "Fatura paga com multa", time: "12/03", color: "success" },
];

export default function TimelineColor() {
  return (
    <div className="w-full max-w-sm">
      <Timeline items={invoice} color="neutral" />
    </div>
  );
}
`,c=`import { Timeline, type TimelineItem } from "@geminexus/reactify";
import {
  CreditCardIcon,
  PackageCheckIcon,
  RotateCcwIcon,
  ShoppingCartIcon,
  TruckIcon,
} from "lucide-react";

// O tom diz o tipo do evento: neutro para o registro, verde para o que deu
// certo, azul para o transporte e vermelho para o problema.
const events: TimelineItem[] = [
  {
    id: "criado",
    title: "Pedido #4827 criado",
    time: "12/03, 09:10",
    description: "3 produtos, pela loja virtual.",
    icon: <ShoppingCartIcon aria-hidden />,
    color: "neutral",
  },
  {
    id: "pago",
    title: "Pagamento aprovado",
    time: "12/03, 09:12",
    description: "Cartão de crédito, em 3 parcelas sem juros.",
    icon: <CreditCardIcon aria-hidden />,
    color: "success",
  },
  {
    id: "enviado",
    title: "Enviado pela Rota Sul",
    time: "13/03, 08:05",
    description: "Código de rastreio RS482700BR.",
    icon: <TruckIcon aria-hidden />,
    color: "info",
  },
  {
    id: "devolvido",
    title: "Item devolvido",
    time: "18/03, 14:30",
    description: "Luminária de mesa articulada: chegou com a cúpula trincada.",
    icon: <RotateCcwIcon aria-hidden />,
    color: "danger",
  },
  {
    id: "reenviado",
    title: "Novo item entregue",
    time: "21/03, 11:02",
    description: "Recebido por Marina Duarte, na portaria.",
    icon: <PackageCheckIcon aria-hidden />,
    color: "success",
  },
];

export default function OrderHistory() {
  return (
    <div className="w-full max-w-md">
      <h3 className="mb-4 text-title">Histórico do pedido</h3>
      <Timeline items={events} headingLevel={4} />
    </div>
  );
}
`,l=`import { Card, Chip, Timeline, type TimelineItem } from "@geminexus/reactify";

// #region etapas
const steps: TimelineItem[] = [
  {
    id: "pago",
    title: "Pagamento aprovado",
    time: "seg., 09:12",
    description: "Cartão de crédito, em 3 parcelas sem juros.",
  },
  {
    id: "separado",
    title: "Pedido separado",
    time: "seg., 15:40",
    description: "3 itens conferidos no Depósito Sul.",
  },
  {
    id: "transporte",
    title: "Em transporte",
    time: "ter., 08:05",
    description: "Saiu de Curitiba com a Rota Sul. Próxima parada: Joinville.",
    // O ponto de agora: anel no marcador e \`aria-current\` no item.
    current: true,
  },
  // O que ainda não aconteceu: marcador vazado e texto apagado.
  { id: "rota", title: "Saiu para entrega", pending: true },
  { id: "entregue", title: "Entregue", description: "Previsão: sexta-feira.", pending: true },
];
// #endregion

export default function DeliveryTracking() {
  return (
    <Card
      title="Pedido #4827"
      subtitle="Rastreio RS482700BR"
      className="w-full max-w-md"
      headerActions={
        <Chip variant="tonal" color="progress" density="compact">
          Em transporte
        </Chip>
      }
    >
      <Timeline items={steps} />
    </Card>
  );
}
`,u=`import { Card, Timeline, type TimelineItem } from "@geminexus/reactify";

const log: TimelineItem[] = [
  { id: "l1", title: "Estoque de canecas reposto: 240 unidades", time: "17:42" },
  { id: "l2", title: "Pedido #4826 separado no Depósito Sul", time: "15:40" },
  { id: "l3", title: "Fatura F-2311 emitida para Café Aurora", time: "14:05" },
  { id: "l4", title: "Entrega do pedido #4819 com atraso", time: "11:30", color: "warning" },
  { id: "l5", title: "Pedido #4825 entregue", time: "10:18", color: "success" },
  { id: "l6", title: "Cliente Livraria do Bairro cadastrado", time: "08:15" },
];

export default function DenseLog() {
  return (
    <Card title="Registro de hoje" subtitle="6 eventos" className="w-full max-w-md">
      {/* Sem ícone, a peça já usa o ponto pequeno. \`classNames.body\` aperta o espaço entre os pontos, e a margem negativa tira o do último. */}
      <Timeline
        items={log}
        size="sm"
        color="neutral"
        className="-mb-3"
        classNames={{ body: "pb-3" }}
      />
    </Card>
  );
}
`,d=`import { Timeline, type TimelineItem } from "@geminexus/reactify";
import { CreditCardIcon, PackageCheckIcon, TruckIcon } from "lucide-react";

const plain: TimelineItem[] = [
  { id: "pago", title: "Pagamento aprovado", time: "09:12" },
  { id: "enviado", title: "Pedido enviado", time: "14:40" },
  { id: "entregue", title: "Pedido entregue", time: "sex., 10:05" },
];

const withIcons: TimelineItem[] = [
  { ...plain[0]!, icon: <CreditCardIcon aria-hidden /> },
  { ...plain[1]!, icon: <TruckIcon aria-hidden /> },
  { ...plain[2]!, icon: <PackageCheckIcon aria-hidden /> },
];

export default function TimelineSizes() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-x-10 gap-y-8">
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">sm (sem ícone)</p>
        <Timeline items={plain} />
      </section>
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">md (com ícone)</p>
        <Timeline items={withIcons} />
      </section>
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">md, sem ícone</p>
        <Timeline items={plain} size="md" />
      </section>
    </div>
  );
}
`,f=a(),p=[{id:`pago`,title:`Pagamento aprovado`,time:`09:12`},{id:`enviado`,title:`Pedido enviado`,time:`14:40`,description:`Com a Rota Sul, de Curitiba.`,current:!0},{id:`entregue`,title:`Entrega`,description:`Previsão: sexta-feira.`,pending:!0}];function m(e){return(0,f.jsx)(`div`,{className:`w-full max-w-sm`,children:(0,f.jsx)(t,{...e,items:p})})}var h=i({name:`Timeline`,slug:`timeline`,category:`dados`,summary:`Sequência de acontecimentos no tempo, ligados por uma linha: o histórico de um pedido, a atividade de um cliente, as etapas de uma entrega.`,thumbnail:(0,f.jsx)(`div`,{className:`w-72`,children:(0,f.jsx)(t,{items:p})}),thumbnailScale:.75,usage:{component:m,codeProps:{items:`etapas`},controls:[{prop:`color`,kind:`color`,options:[`primary`,`neutral`,`info`,`success`,`warning`,`danger`],initial:`primary`},{prop:`size`,kind:`segment`,options:[`sm`,`md`],initial:`sm`,initialIsDefault:!0}]},api:[`Timeline`],anatomy:{parts:e,labels:{root:`Raiz (a lista)`,item:`Ponto`,marker:`Marcador`,line:`Linha até o próximo ponto`,body:`Corpo`,title:`Título`,time:`Quando`,description:`Detalhe`,content:`Conteúdo livre`},render:e=>(0,f.jsx)(`div`,{className:`w-80 max-w-full`,children:(0,f.jsx)(t,{classNames:e,items:[{id:`enviado`,title:`Pedido enviado`,time:`14:40`,description:`Com a Rota Sul.`,icon:(0,f.jsx)(n,{"aria-hidden":!0}),content:(0,f.jsx)(`span`,{className:`rounded-md bg-muted px-2 py-1 font-mono text-meta`,children:`RS482700BR`})},{id:`entregue`,title:`Entrega`,pending:!0}]})})},guide:{props:[{title:`Tamanho do marcador`,text:'`size` é `"sm"`, `"md"`: o ponto de 10px, para o histórico denso, ou o círculo de 28px, que leva o `icon` do ponto. Sem a prop, a peça escolhe: `md` quando algum ponto tem ícone, `sm` quando nenhum tem. No `sm`, o ícone não aparece.',example:r(`timeline-tamanho`,{"tamanho.tsx":d},`wide`)},{title:`Cor da linha e do ponto`,text:'`color` dá o tom de todos os marcadores (padrão `"primary"`), e cada ponto troca o seu com `color` no item: um tom do kit ou uma cor CSS.',example:r(`timeline-cor`,{"cor.tsx":s})}],examples:[{title:`Rastreio de uma entrega`,text:"`current` marca o ponto em que a entrega está, com um anel no marcador; `pending` apaga o que ainda não aconteceu. A ordem é a do percurso, do começo ao fim.",example:r(`timeline-rastreio-da-entrega`,{"rastreio-da-entrega.tsx":l})},{title:`Histórico de um pedido`,text:"Cada evento com o ícone do tipo e um tom: o verde para o que deu certo, o vermelho para o problema. Com `headingLevel`, o título de cada ponto vira um heading, e a pessoa navega por eles.",example:r(`timeline-historico-do-pedido`,{"historico-do-pedido.tsx":c})},{title:`Atividade de um cliente`,text:"`time` aceita um nó: aqui, o `RelativeTime`. `content` leva conteúdo livre abaixo do detalhe: o comentário num `Card` tonal, o botão do recibo.",example:r(`timeline-atividade-do-cliente`,{"atividade-do-cliente.tsx":o})},{title:`Registro denso`,text:'Muitos eventos de uma linha só: `size="sm"`, o tom neutro e menos espaço entre os pontos, por `classNames.body`. Só o que foge do normal ganha cor.',example:r(`timeline-registro-denso`,{"registro-denso.tsx":u})}]},a11y:{notes:["É uma lista ordenada (`<ol>`): o leitor de tela anuncia quantos pontos há e a posição de cada um. Os marcadores e a linha são decorativos.",'O ponto com `current` leva `aria-current="step"`. O `pending` é só visual: quando importa, diga no texto (“Previsão: sexta-feira”).',`O tom e o ícone do marcador não chegam ao leitor de tela: o título do ponto precisa dizer o que aconteceu sem eles (“Item devolvido”, não só o vermelho).`,"Sem `headingLevel`, o título é texto; com ele, um heading daquele nível. Use quando os pontos são partes da página que a pessoa percorre.","A peça não recebe foco; o que é interativo dentro de `content` (um botão, um link) entra na ordem de Tab normal."]},agent:{usage:`<Timeline
  items={[
    { id: "pago", title: "Pagamento aprovado", time: "09:12" },
    { id: "enviado", title: "Pedido enviado", time: "14:40", current: true },
    { id: "entregue", title: "Entrega", pending: true },
  ]}
/>`},related:[`Stepper`,`List`,`RelativeTime`,`DescriptionList`],whenToUse:`Use para mostrar o que aconteceu, em ordem, quando a sequência importa: histórico de um pedido, atividade de um cliente, rastreio de uma entrega.

- Para etapas que a pessoa percorre e preenche, use o **Stepper**.
- Para itens sem ordem no tempo, use a **List**.
- Para muitos registros com filtro e ordenação, use a **DataTable**.
- Para um só estado (Em transporte), use o **Chip**.`});export{h as default};