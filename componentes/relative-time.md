# RelativeTime

Quanto tempo faz, ou falta, desde uma data: "há 5 minutos", "ontem", "em 3 dias". O texto se atualiza sozinho e a data completa fica na dica.

```tsx
import { RelativeTime } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` (obrigatória) | `Date \| number \| string` | — | A data: `Date`, timestamp em ms ou texto ISO 8601. |
| `length` | `RelativeTimeStyle` | `"long"` | Por extenso ("há 5 minutos") ou curto ("há 5 min."). Padrão: `"long"`. |
| `format` | `Exclude<DateFormat, "time">` | `"datetime"` | A data completa, mostrada na dica e antes de o navegador assumir: só o dia ou dia e hora. Padrão: `"datetime"`. |
| `absoluteAfter` | `number` | — | A partir de quantos milissegundos de distância a peça mostra a data completa no lugar do tempo relativo ("12/03/2026" em vez de "há 9 meses"). Sem ele, sempre relativo. |
| `now` | `Date \| number` | — | O instante de comparação, fixo: com ele a peça não usa o relógio (não se atualiza) e desenha o tempo relativo já no servidor. Serve ao relatório "em relação ao fechamento", ao teste e à story. Sem ele, agora. |
| `interval` | `number` | — | De quanto em quanto tempo o texto se atualiza, em ms. Padrão: 30000. |
| `tooltip` | `boolean` | `true` | Mostra a data completa numa dica, no mouse e no toque longo. Padrão: `true`. |
| `className` | `string` | — | Classes da raiz. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [DateFormat](https://geminexus.github.io/Reactify/api/tipos/DateFormat.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [RelativeTimeStyle](https://geminexus.github.io/Reactify/api/tipos/RelativeTimeStyle.md).

## Guia

### Props

#### Por extenso ou curto

`length` é `"long"`, `"short"`, `"narrow"` (padrão `"long"`). A unidade sobe sozinha, de minuto a ano, e o valor arredonda para baixo, como as pessoas contam; abaixo de 45 segundos é "agora". `short` e `narrow` servem à coluna estreita.

```tsx title="estilos.tsx"
import { RelativeTime } from "@geminexus/reactify";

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

function Lengths() {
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
```

```ts title="abertura.ts"
import { useSyncExternalStore } from "react";

export const minute = 60_000;
export const hour = 60 * minute;
export const day = 24 * hour;

let openedAt: number | undefined;
const subscribe = () => () => {};
const getSnapshot = () => (openedAt ??= Date.now());
const getServerSnapshot = () => undefined;

/**
 * O instante em que a tela abriu, fixo dali em diante; `undefined` no
 * servidor. As datas de mentira dos exemplos contam a partir dele, para o
 * texto relativo ser o mesmo em toda visita. No app, a data vem do registro.
 */
export function useOpenedAt(): number | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
```

#### Datas à frente

A mesma peça serve ao prazo: a data no futuro vira “em 5 horas”, “amanhã”, “em 12 dias”. O texto em volta (Vence, Venceu) é do app.

```tsx title="prazos.tsx"
import { Chip, RelativeTime } from "@geminexus/reactify";

import { day, hour, minute, useOpenedAt } from "./abertura";

const invoices = [
  { id: "F-2291", customer: "Mercado Bom Preço", dueIn: -2 * day - hour },
  { id: "F-2304", customer: "Livraria do Bairro", dueIn: 5 * hour + 10 * minute },
  { id: "F-2310", customer: "Empório Vida Plena", dueIn: day + hour },
  { id: "F-2318", customer: "Papelaria Modelo", dueIn: 12 * day + hour },
];

function InvoiceDeadlines() {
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
```

```ts title="abertura.ts"
import { useSyncExternalStore } from "react";

export const minute = 60_000;
export const hour = 60 * minute;
export const day = 24 * hour;

let openedAt: number | undefined;
const subscribe = () => () => {};
const getSnapshot = () => (openedAt ??= Date.now());
const getServerSnapshot = () => undefined;

/**
 * O instante em que a tela abriu, fixo dali em diante; `undefined` no
 * servidor. As datas de mentira dos exemplos contam a partir dele, para o
 * texto relativo ser o mesmo em toda visita. No app, a data vem do registro.
 */
export function useOpenedAt(): number | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
```

#### Data completa depois de um prazo

Com `absoluteAfter` (em milissegundos), o que está mais longe do que isso mostra a data no lugar do tempo relativo, sem dica. `format` escolhe entre `"date"`, `"datetime"`, na data mostrada e na dica.

```tsx title="data-completa.tsx"
import { RelativeTime } from "@geminexus/reactify";

import { day, hour, useOpenedAt } from "./abertura";

const notes = [
  { id: "n1", text: "Cliente pediu entrega na portaria.", age: 2 * hour },
  { id: "n2", text: "Endereço conferido por telefone.", age: 3 * day },
  { id: "n3", text: "Cadastro aprovado pelo financeiro.", age: 26 * day },
  { id: "n4", text: "Primeira compra na loja.", age: 300 * day },
];

function AbsoluteAfterAWeek() {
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
```

```ts title="abertura.ts"
import { useSyncExternalStore } from "react";

export const minute = 60_000;
export const hour = 60 * minute;
export const day = 24 * hour;

let openedAt: number | undefined;
const subscribe = () => () => {};
const getSnapshot = () => (openedAt ??= Date.now());
const getServerSnapshot = () => undefined;

/**
 * O instante em que a tela abriu, fixo dali em diante; `undefined` no
 * servidor. As datas de mentira dos exemplos contam a partir dele, para o
 * texto relativo ser o mesmo em toda visita. No app, a data vem do registro.
 */
export function useOpenedAt(): number | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
```

#### Fora da peça: formatRelative e useNow

Para compor a frase inteira, ou mostrar uma contagem, use as duas ferramentas da peça: `formatRelative` (do `useFormat()`, já no `locale` do provider) escreve o texto, e `useNow(intervalo)` entrega o instante atual e redesenha a cada passo. Aqui, o relógio anda de segundo em segundo.

```tsx title="fora-da-peca.tsx"
import { Card, useFormat, useNow } from "@geminexus/reactify";
import { TimerIcon } from "lucide-react";
import { minute, useOpenedAt } from "./abertura";

function CartReservation() {
  const { formatRelative, formatDate } = useFormat();
  // Um passo por segundo, dividido com quem mais pedir o mesmo intervalo.
  // No servidor e antes de hidratar, `now` é `undefined`.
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
```

```ts title="abertura.ts"
import { useSyncExternalStore } from "react";

export const minute = 60_000;
export const hour = 60 * minute;
export const day = 24 * hour;

let openedAt: number | undefined;
const subscribe = () => () => {};
const getSnapshot = () => (openedAt ??= Date.now());
const getServerSnapshot = () => undefined;

/**
 * O instante em que a tela abriu, fixo dali em diante; `undefined` no
 * servidor. As datas de mentira dos exemplos contam a partir dele, para o
 * texto relativo ser o mesmo em toda visita. No app, a data vem do registro.
 */
export function useOpenedAt(): number | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
```

### Exemplos

#### Feed de atividade

Quem fez o quê, com o tempo logo abaixo. Depois de 30 dias (`absoluteAfter`), a data diz mais do que “há 1 mês”.

```tsx title="feed-de-atividade.tsx"
import { Avatar, Card, RelativeTime, Skeleton } from "@geminexus/reactify";

import { day, useOpenedAt } from "./abertura";
import { activities } from "./atividades";

function ActivityFeed() {
  const openedAt = useOpenedAt();
  return (
    <Card title="Atividade da loja" subtitle="Últimos 60 dias" className="w-full max-w-md">
      {openedAt === undefined ? (
        <Skeleton preset="list" rows={activities.length} avatar />
      ) : (
        <ol className="flex flex-col gap-4">
          {activities.map((activity) => (
            <li key={activity.id} className="flex items-start gap-3">
              {/* O nome está no texto ao lado: `alt=""` tira o avatar do leitor de tela. */}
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
```

```ts title="atividades.ts"
import { day, hour, minute } from "./abertura";

export interface Activity {
  id: string;
  author: string;
  action: string;
  target: string;
  /** Há quanto tempo, em ms. No app, o registro traz a data (`createdAt`). */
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
```

```ts title="abertura.ts"
import { useSyncExternalStore } from "react";

export const minute = 60_000;
export const hour = 60 * minute;
export const day = 24 * hour;

let openedAt: number | undefined;
const subscribe = () => () => {};
const getSnapshot = () => (openedAt ??= Date.now());
const getServerSnapshot = () => undefined;

/**
 * O instante em que a tela abriu, fixo dali em diante; `undefined` no
 * servidor. As datas de mentira dos exemplos contam a partir dele, para o
 * texto relativo ser o mesmo em toda visita. No app, a data vem do registro.
 */
export function useOpenedAt(): number | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
```

#### Pedidos recentes

Na ponta de cada linha, `length="short"` cabe embaixo do valor. Todos os tempos da tela dividem um temporizador, e a lista se atualiza sem o app fazer nada.

```tsx title="pedidos-recentes.tsx"
import { Card, Chip, RelativeTime, Skeleton, useFormat } from "@geminexus/reactify";

import { useOpenedAt } from "./abertura";
import { orders, statusColors } from "./pedidos";

function RecentOrders() {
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
```

```ts title="pedidos.ts"
import { day, hour, minute } from "./abertura";

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: "Novo" | "Pago" | "Em separação" | "Enviado" | "Entregue";
  /** Há quanto tempo o pedido foi criado, em ms. No app, é o `createdAt`. */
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
```

```ts title="abertura.ts"
import { useSyncExternalStore } from "react";

export const minute = 60_000;
export const hour = 60 * minute;
export const day = 24 * hour;

let openedAt: number | undefined;
const subscribe = () => () => {};
const getSnapshot = () => (openedAt ??= Date.now());
const getServerSnapshot = () => undefined;

/**
 * O instante em que a tela abriu, fixo dali em diante; `undefined` no
 * servidor. As datas de mentira dos exemplos contam a partir dele, para o
 * texto relativo ser o mesmo em toda visita. No app, a data vem do registro.
 */
export function useOpenedAt(): number | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
```

## Acessibilidade

- É um `<time>` com a data da máquina no `dateTime` (ISO 8601): o leitor de tela lê o texto relativo, e a data exata segue disponível.
- A data completa abre numa dica no mouse; `tooltip={false}` a tira. Não dependa da dica para um dado que a pessoa precisa: mostre a data ao lado, ou use `absoluteAfter`.
- A troca do texto a cada intervalo não é anunciada: o leitor de tela lê o valor atual quando passa pela peça.
- No servidor e antes de hidratar, a peça desenha a data completa, e troca para o tempo relativo no navegador.

## Quando usar e quando não usar

Use onde importa há quanto tempo algo aconteceu, ou quanto falta: feed de atividade, lista de pedidos, comentários, prazos.

- Onde a data exata é o dado (nota fiscal, extrato, relatório), mostre a data com `formatDate` do `useFormat()`.
- Para registros antigos, limite o relativo com `absoluteAfter`.
- Para compor a frase inteira ou uma contagem regressiva, use `formatRelative` e `useNow`.

## Veja também

- [TruncatedText](https://geminexus.github.io/Reactify/componentes/truncated-text.md)
- [DescriptionList](https://geminexus.github.io/Reactify/componentes/description-list.md)
- [List](https://geminexus.github.io/Reactify/componentes/list.md)
