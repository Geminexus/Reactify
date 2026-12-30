import{t as e}from"./relative-time-BAFa-B5k.js";import{r as t,t as n}from"./define-C6gg7Qwt.js";import{i as r,r as i}from"./abertura-BI8CNBo5.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`import { useSyncExternalStore } from "react";

export const minute = 60_000;
export const hour = 60 * minute;
export const day = 24 * hour;

let openedAt: number | undefined;
const subscribe = () => () => {};
const getSnapshot = () => (openedAt ??= Date.now());
const getServerSnapshot = () => undefined;

/**
 * O instante em que a tela abriu, fixo dali em diante; \`undefined\` no
 * servidor. As datas de mentira dos exemplos contam a partir dele, para o
 * texto relativo ser o mesmo em toda visita. No app, a data vem do registro.
 */
export function useOpenedAt(): number | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
`,s=`import { day, hour, minute } from "./abertura";

export interface Activity {
  id: string;
  author: string;
  action: string;
  target: string;
  /** Há quanto tempo, em ms. No app, o registro traz a data (\`createdAt\`). */
  age: number;
}

export const activities: Activity[] = [
  {
    id: "a1",
    author: "Joana Lima",
    action: "aprovou o pagamento do",
    target: "pedido #4827",
    age: 30_000,
  },
  {
    id: "a2",
    author: "Júlio Andrade",
    action: "emitiu a nota fiscal do",
    target: "pedido #4826",
    age: 8 * minute,
  },
  {
    id: "a3",
    author: "Marina Costa",
    action: "separou os 14 itens do",
    target: "pedido #4821",
    age: 2 * hour,
  },
  {
    id: "a4",
    author: "Júlio Andrade",
    action: "cadastrou o cliente",
    target: "Empório Vida Plena",
    age: 26 * hour,
  },
  {
    id: "a5",
    author: "Joana Lima",
    action: "repôs o estoque de",
    target: "Luminária de mesa",
    age: 4 * day,
  },
  {
    id: "a6",
    author: "Marina Costa",
    action: "encerrou a fatura",
    target: "F-2291",
    age: 40 * day,
  },
];
`,c=`import { RelativeTime } from "@geminexus/reactify";

import { day, hour, useOpenedAt } from "./abertura";

const notes = [
  { id: "n1", text: "Cliente pediu entrega na portaria.", age: 2 * hour },
  { id: "n2", text: "Endereço conferido por telefone.", age: 3 * day },
  { id: "n3", text: "Cadastro aprovado pelo financeiro.", age: 26 * day },
  { id: "n4", text: "Primeira compra na loja.", age: 300 * day },
];

export default function AbsoluteAfterAWeek() {
  const openedAt = useOpenedAt();
  if (openedAt === undefined) return null;
  return (
    <ul className="flex w-full max-w-md flex-col gap-3">
      {notes.map((note) => (
        <li key={note.id} className="flex items-baseline justify-between gap-4">
          <span className="text-ui">{note.text}</span>
          {/* Até 7 dias, relativo; depois, a data. */}
          <RelativeTime
            value={openedAt - note.age}
            absoluteAfter={7 * day}
            format="date"
            className="shrink-0 text-meta text-muted-foreground"
          />
        </li>
      ))}
    </ul>
  );
}
`,l=`import { RelativeTime } from "@geminexus/reactify";

import { day, hour, minute, useOpenedAt } from "./abertura";

const lengths = ["long", "short", "narrow"] as const;

const distances = [
  { label: "Segundos", ms: 10_000 },
  { label: "5 min", ms: 5 * minute },
  { label: "3 h", ms: 3 * hour },
  { label: "1 dia", ms: day },
  { label: "15 dias", ms: 15 * day },
  { label: "2 anos", ms: 800 * day },
];

export default function Lengths() {
  const openedAt = useOpenedAt();
  if (openedAt === undefined) return null;
  return (
    <table className="w-full max-w-md border-collapse text-left text-ui">
      <thead>
        <tr>
          <th scope="col" className="pr-2 pb-2 text-meta font-semibold text-muted-foreground">
            Distância
          </th>
          {lengths.map((length) => (
            <th
              key={length}
              scope="col"
              className="pr-2 pb-2 text-meta font-semibold text-muted-foreground"
            >
              {length}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {distances.map((distance) => (
          <tr key={distance.label} className="border-t border-border">
            <th scope="row" className="py-2 pr-2 font-normal text-muted-foreground">
              {distance.label}
            </th>
            {lengths.map((length) => (
              <td key={length} className="py-2 pr-2 whitespace-nowrap">
                <RelativeTime value={openedAt - distance.ms} length={length} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
`,u=`import { Avatar, Card, RelativeTime, Skeleton } from "@geminexus/reactify";

import { day, useOpenedAt } from "./abertura";
import { activities } from "./atividades";

export default function ActivityFeed() {
  const openedAt = useOpenedAt();
  return (
    <Card title="Atividade da loja" subtitle="Últimos 60 dias" className="w-full max-w-md">
      {openedAt === undefined ? (
        <Skeleton preset="list" rows={activities.length} avatar />
      ) : (
        <ol className="flex flex-col gap-4">
          {activities.map((activity) => (
            <li key={activity.id} className="flex items-start gap-3">
              {/* O nome está no texto ao lado: \`alt=""\` tira o avatar do leitor de tela. */}
              <Avatar name={activity.author} size="sm" alt="" />
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-ui font-normal break-words">
                  <span className="font-medium text-foreground">{activity.author}</span>{" "}
                  {activity.action} <span className="font-medium">{activity.target}</span>
                </p>
                {/* Depois de 30 dias, a data diz mais do que "há 1 mês". */}
                <RelativeTime
                  value={openedAt - activity.age}
                  absoluteAfter={30 * day}
                  format="date"
                  className="self-start text-meta text-muted-foreground"
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
`,d=`import { Card, useFormat, useNow } from "@geminexus/reactify";
import { TimerIcon } from "lucide-react";
import { minute, useOpenedAt } from "./abertura";

export default function CartReservation() {
  const { formatRelative, formatDate } = useFormat();
  // Um passo por segundo, dividido com quem mais pedir o mesmo intervalo.
  // No servidor e antes de hidratar, \`now\` é \`undefined\`.
  const now = useNow(1000);
  // A reserva de mentira: 10 minutos a partir de quando a tela abre.
  const openedAt = useOpenedAt();
  const deadline = openedAt === undefined ? undefined : openedAt + 10 * minute;

  const left = now === undefined || deadline === undefined ? undefined : deadline - now;
  const seconds = left === undefined ? undefined : Math.max(0, Math.ceil(left / 1000));

  return (
    <Card
      title="Itens reservados"
      subtitle="Luminária de mesa e cabo de 2 m"
      prependIcon={<TimerIcon aria-hidden />}
      className="w-full max-w-sm"
    >
      {seconds === undefined || deadline === undefined ? (
        <p className="text-ui text-muted-foreground">Calculando o tempo da reserva…</p>
      ) : seconds === 0 ? (
        <p className="text-ui text-muted-foreground">
          A reserva acabou. Adicione os itens de novo.
        </p>
      ) : (
        <div className="flex flex-col gap-1">
          <p className="text-heading text-foreground tabular-nums">
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </p>
          <p className="text-ui text-muted-foreground">
            A reserva acaba {formatRelative(deadline, { now, style: "long" })}, às{" "}
            {formatDate(deadline, "time")}.
          </p>
        </div>
      )}
    </Card>
  );
}
`,f=`import { day, hour, minute } from "./abertura";

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: "Novo" | "Pago" | "Em separação" | "Enviado" | "Entregue";
  /** Há quanto tempo o pedido foi criado, em ms. No app, é o \`createdAt\`. */
  age: number;
}

export const orders: Order[] = [
  { id: "4827", customer: "Mercado Bom Preço", total: 1249.9, status: "Novo", age: 40_000 },
  { id: "4826", customer: "Livraria do Bairro", total: 386.5, status: "Pago", age: 12 * minute },
  {
    id: "4825",
    customer: "Distribuidora Horizonte de Materiais de Construção",
    total: 8420,
    status: "Em separação",
    age: 3 * hour,
  },
  { id: "4819", customer: "Empório Vida Plena", total: 152.3, status: "Enviado", age: 27 * hour },
  { id: "4790", customer: "Papelaria Modelo", total: 2075.4, status: "Entregue", age: 9 * day },
];

export const statusColors = {
  Novo: "primary",
  Pago: "success",
  "Em separação": "progress",
  Enviado: "neutral",
  Entregue: "neutral",
} as const;
`,p=`import { Card, Chip, RelativeTime, Skeleton, useFormat } from "@geminexus/reactify";

import { useOpenedAt } from "./abertura";
import { orders, statusColors } from "./pedidos";

export default function RecentOrders() {
  const { formatNumber } = useFormat();
  const openedAt = useOpenedAt();
  return (
    <Card title="Pedidos recentes" subtitle="Atualizado sozinho" className="w-full max-w-lg">
      {openedAt === undefined ? (
        <Skeleton preset="list" rows={orders.length} />
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {orders.map((order) => (
            <li key={order.id} className="flex items-start gap-3 py-3">
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                <span className="text-ui font-medium break-words">
                  #{order.id} · {order.customer}
                </span>
                <Chip variant="tonal" color={statusColors[order.status]} density="compact">
                  {order.status}
                </Chip>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="text-ui tabular-nums">
                  {formatNumber("currency", order.total)}
                </span>
                {/* Curto na coluna estreita; a data inteira fica na dica. */}
                <RelativeTime
                  value={openedAt - order.age}
                  length="short"
                  className="text-meta text-muted-foreground"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
`,m=`import { Chip, RelativeTime } from "@geminexus/reactify";

import { day, hour, minute, useOpenedAt } from "./abertura";

const invoices = [
  { id: "F-2291", customer: "Mercado Bom Preço", dueIn: -2 * day - hour },
  { id: "F-2304", customer: "Livraria do Bairro", dueIn: 5 * hour + 10 * minute },
  { id: "F-2310", customer: "Empório Vida Plena", dueIn: day + hour },
  { id: "F-2318", customer: "Papelaria Modelo", dueIn: 12 * day + hour },
];

export default function InvoiceDeadlines() {
  const openedAt = useOpenedAt();
  if (openedAt === undefined) return null;
  return (
    <ul className="flex w-full max-w-md flex-col divide-y divide-border">
      {invoices.map((invoice) => (
        <li key={invoice.id} className="flex items-center gap-3 py-2.5">
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-ui font-medium">{invoice.customer}</span>
            <span className="text-meta text-muted-foreground">Fatura {invoice.id}</span>
          </div>
          {/* A mesma peça serve ao passado e ao futuro: o sinal sai da data. */}
          <Chip
            variant="tonal"
            density="compact"
            color={invoice.dueIn < 0 ? "danger" : invoice.dueIn < day ? "warning" : "neutral"}
          >
            {invoice.dueIn < 0 ? "Venceu " : "Vence "}
            <RelativeTime value={openedAt + invoice.dueIn} />
          </Chip>
        </li>
      ))}
    </ul>
  );
}
`,h=a();function g(t){let n=r();return n===void 0?null:(0,h.jsxs)(`p`,{className:`text-ui`,children:[`Pedido #4827, criado `,(0,h.jsx)(e,{...t,value:n-5*i})]})}var _=new Date(2026,11,14,9,30),v=n({name:`RelativeTime`,slug:`relative-time`,category:`dados`,summary:`Quanto tempo faz, ou falta, desde uma data: "há 5 minutos", "ontem", "em 3 dias". O texto se atualiza sozinho e a data completa fica na dica.`,thumbnail:(0,h.jsxs)(`div`,{className:`flex w-64 flex-col gap-2 rounded-lg border border-border bg-card p-3 text-ui`,children:[(0,h.jsx)(`span`,{className:`font-medium`,children:`Pedido #4827 · Mercado Bom Preço`}),(0,h.jsx)(e,{value:_,className:`text-meta text-muted-foreground`})]}),thumbnailScale:.9,usage:{component:g,codeProps:{value:`order.createdAt`},controls:[{prop:`length`,kind:`segment`,options:[`long`,`short`,`narrow`]},{prop:`format`,kind:`segment`,options:[`datetime`,`date`]},{prop:`tooltip`,kind:`switch`,initial:!0}]},api:[`RelativeTime`],guide:{props:[{title:`Por extenso ou curto`,text:'`length` é `"long"`, `"short"`, `"narrow"` (padrão `"long"`). A unidade sobe sozinha, de minuto a ano, e o valor arredonda para baixo, como as pessoas contam; abaixo de 45 segundos é "agora". `short` e `narrow` servem à coluna estreita.',example:t(`relative-time-estilos`,{"estilos.tsx":l,"abertura.ts":o})},{title:`Datas à frente`,text:`A mesma peça serve ao prazo: a data no futuro vira “em 5 horas”, “amanhã”, “em 12 dias”. O texto em volta (Vence, Venceu) é do app.`,example:t(`relative-time-prazos`,{"prazos.tsx":m,"abertura.ts":o})},{title:`Data completa depois de um prazo`,text:'Com `absoluteAfter` (em milissegundos), o que está mais longe do que isso mostra a data no lugar do tempo relativo, sem dica. `format` escolhe entre `"date"`, `"datetime"`, na data mostrada e na dica.',example:t(`relative-time-data-completa`,{"data-completa.tsx":c,"abertura.ts":o})},{title:`Fora da peça: formatRelative e useNow`,text:"Para compor a frase inteira, ou mostrar uma contagem, use as duas ferramentas da peça: `formatRelative` (do `useFormat()`, já no `locale` do provider) escreve o texto, e `useNow(intervalo)` entrega o instante atual e redesenha a cada passo. Aqui, o relógio anda de segundo em segundo.",example:t(`relative-time-fora-da-peca`,{"fora-da-peca.tsx":d,"abertura.ts":o})}],examples:[{title:`Feed de atividade`,text:"Quem fez o quê, com o tempo logo abaixo. Depois de 30 dias (`absoluteAfter`), a data diz mais do que “há 1 mês”.",example:t(`relative-time-feed-de-atividade`,{"feed-de-atividade.tsx":u,"atividades.ts":s,"abertura.ts":o})},{title:`Pedidos recentes`,text:'Na ponta de cada linha, `length="short"` cabe embaixo do valor. Todos os tempos da tela dividem um temporizador, e a lista se atualiza sem o app fazer nada.',example:t(`relative-time-pedidos-recentes`,{"pedidos-recentes.tsx":p,"pedidos.ts":f,"abertura.ts":o})}]},a11y:{notes:["É um `<time>` com a data da máquina no `dateTime` (ISO 8601): o leitor de tela lê o texto relativo, e a data exata segue disponível.","A data completa abre numa dica no mouse; `tooltip={false}` a tira. Não dependa da dica para um dado que a pessoa precisa: mostre a data ao lado, ou use `absoluteAfter`.",`A troca do texto a cada intervalo não é anunciada: o leitor de tela lê o valor atual quando passa pela peça.`,`No servidor e antes de hidratar, a peça desenha a data completa, e troca para o tempo relativo no navegador.`]},agent:{extras:[{name:`formatRelative`,text:'O texto do tempo relativo fora da peça ("há 5 minutos", "em 3 dias"). Em componente, use o do `useFormat()`, já no `locale` do provider: `formatRelative(valor, { now, style })`. A função pura de `helpers` recebe o `locale`: `formatRelative(valor, locale, opções)`. Valor que não é data vira `undefined`.',usage:`formatRelative(invoice.dueAt, "pt-BR", { style: "short" }); // "em 3 dias"`},{name:`useNow`,text:"O instante atual em milissegundos, atualizado a cada `interval` (padrão 30000): para contagem regressiva ou “aberto agora”. Componentes com o mesmo intervalo dividem um temporizador. No servidor e antes de hidratar devolve `undefined`: desenhe o valor absoluto nesse caso.",usage:`const now = useNow(1000);
const left = now === undefined ? undefined : deadline - now;`}]},related:[`TruncatedText`,`DescriptionList`,`List`],whenToUse:"Use onde importa há quanto tempo algo aconteceu, ou quanto falta: feed de atividade, lista de pedidos, comentários, prazos.\n\n- Onde a data exata é o dado (nota fiscal, extrato, relatório), mostre a data com `formatDate` do `useFormat()`.\n- Para registros antigos, limite o relativo com `absoluteAfter`.\n- Para compor a frase inteira ou uma contagem regressiva, use `formatRelative` e `useNow`."});export{v as default};