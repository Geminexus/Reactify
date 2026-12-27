import { RelativeTime, type RelativeTimeProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { minute, useOpenedAt } from "../../../examples/relative-time/abertura";
import abertura from "../../../examples/relative-time/abertura.ts?raw";
import atividades from "../../../examples/relative-time/atividades.ts?raw";
import dataCompleta from "../../../examples/relative-time/data-completa.example.tsx?raw";
import estilos from "../../../examples/relative-time/estilos.example.tsx?raw";
import feedDeAtividade from "../../../examples/relative-time/feed-de-atividade.example.tsx?raw";
import foraDaPeca from "../../../examples/relative-time/fora-da-peca.example.tsx?raw";
import pedidos from "../../../examples/relative-time/pedidos.ts?raw";
import pedidosRecentes from "../../../examples/relative-time/pedidos-recentes.example.tsx?raw";
import prazos from "../../../examples/relative-time/prazos.example.tsx?raw";

// O Uso desenha um pedido criado 5 minutos antes de a página abrir.
function PedidoCriado(props: Omit<RelativeTimeProps, "value">) {
  const openedAt = useOpenedAt();
  if (openedAt === undefined) return null;
  return (
    <p className="text-ui">
      Pedido #4827, criado <RelativeTime {...props} value={openedAt - 5 * minute} />
    </p>
  );
}

// Na miniatura não há navegador: a peça desenha a data completa.
const thumbnailDate = new Date(2026, 11, 14, 9, 30);

export default defineComponentDoc({
  name: "RelativeTime",
  slug: "relative-time",
  category: "dados",
  summary:
    'Quanto tempo faz, ou falta, desde uma data: "há 5 minutos", "ontem", "em 3 dias". O texto se atualiza sozinho e a data completa fica na dica.',
  thumbnail: (
    <div className="flex w-64 flex-col gap-2 rounded-lg border border-border bg-card p-3 text-ui">
      <span className="font-medium">Pedido #4827 · Mercado Bom Preço</span>
      <RelativeTime value={thumbnailDate} className="text-meta text-muted-foreground" />
    </div>
  ),
  thumbnailScale: 0.9,
  usage: {
    component: PedidoCriado,
    codeProps: { value: "order.createdAt" },
    controls: [
      { prop: "length", kind: "segment", options: ["long", "short", "narrow"] },
      { prop: "format", kind: "segment", options: ["datetime", "date"] },
      { prop: "tooltip", kind: "switch", initial: true },
    ],
  },
  api: ["RelativeTime"],
  guide: {
    props: [
      {
        title: "Por extenso ou curto",
        text: '`length` é <ApiValues of="RelativeTime.length" /> (padrão <ApiDefault of="RelativeTime.length" />). A unidade sobe sozinha, de minuto a ano, e o valor arredonda para baixo, como as pessoas contam; abaixo de 45 segundos é "agora". `short` e `narrow` servem à coluna estreita.',
        example: exampleRef("relative-time-estilos", {
          "estilos.tsx": estilos,
          "abertura.ts": abertura,
        }),
      },
      {
        title: "Datas à frente",
        text: "A mesma peça serve ao prazo: a data no futuro vira “em 5 horas”, “amanhã”, “em 12 dias”. O texto em volta (Vence, Venceu) é do app.",
        example: exampleRef("relative-time-prazos", {
          "prazos.tsx": prazos,
          "abertura.ts": abertura,
        }),
      },
      {
        title: "Data completa depois de um prazo",
        text: 'Com `absoluteAfter` (em milissegundos), o que está mais longe do que isso mostra a data no lugar do tempo relativo, sem dica. `format` escolhe entre <ApiValues of="RelativeTime.format" />, na data mostrada e na dica.',
        example: exampleRef("relative-time-data-completa", {
          "data-completa.tsx": dataCompleta,
          "abertura.ts": abertura,
        }),
      },
      {
        title: "Fora da peça: formatRelative e useNow",
        text: "Para compor a frase inteira, ou mostrar uma contagem, use as duas ferramentas da peça: `formatRelative` (do `useFormat()`, já no `locale` do provider) escreve o texto, e `useNow(intervalo)` entrega o instante atual e redesenha a cada passo. Aqui, o relógio anda de segundo em segundo.",
        example: exampleRef("relative-time-fora-da-peca", {
          "fora-da-peca.tsx": foraDaPeca,
          "abertura.ts": abertura,
        }),
      },
    ],
    examples: [
      {
        title: "Feed de atividade",
        text: "Quem fez o quê, com o tempo logo abaixo. Depois de 30 dias (`absoluteAfter`), a data diz mais do que “há 1 mês”.",
        example: exampleRef("relative-time-feed-de-atividade", {
          "feed-de-atividade.tsx": feedDeAtividade,
          "atividades.ts": atividades,
          "abertura.ts": abertura,
        }),
      },
      {
        title: "Pedidos recentes",
        text: 'Na ponta de cada linha, `length="short"` cabe embaixo do valor. Todos os tempos da tela dividem um temporizador, e a lista se atualiza sem o app fazer nada.',
        example: exampleRef("relative-time-pedidos-recentes", {
          "pedidos-recentes.tsx": pedidosRecentes,
          "pedidos.ts": pedidos,
          "abertura.ts": abertura,
        }),
      },
    ],
  },
  a11y: {
    notes: [
      "É um `<time>` com a data da máquina no `dateTime` (ISO 8601): o leitor de tela lê o texto relativo, e a data exata segue disponível.",
      "A data completa abre numa dica no mouse; `tooltip={false}` a tira. Não dependa da dica para um dado que a pessoa precisa: mostre a data ao lado, ou use `absoluteAfter`.",
      "A troca do texto a cada intervalo não é anunciada: o leitor de tela lê o valor atual quando passa pela peça.",
      "No servidor e antes de hidratar, a peça desenha a data completa, e troca para o tempo relativo no navegador.",
    ],
  },
  agent: {
    extras: [
      {
        name: "formatRelative",
        text: 'O texto do tempo relativo fora da peça ("há 5 minutos", "em 3 dias"). Em componente, use o do `useFormat()`, já no `locale` do provider: `formatRelative(valor, { now, style })`. A função pura de `helpers` recebe o `locale`: `formatRelative(valor, locale, opções)`. Valor que não é data vira `undefined`.',
        usage: 'formatRelative(invoice.dueAt, "pt-BR", { style: "short" }); // "em 3 dias"',
      },
      {
        name: "useNow",
        text: "O instante atual em milissegundos, atualizado a cada `interval` (padrão 30000): para contagem regressiva ou “aberto agora”. Componentes com o mesmo intervalo dividem um temporizador. No servidor e antes de hidratar devolve `undefined`: desenhe o valor absoluto nesse caso.",
        usage:
          "const now = useNow(1000);\nconst left = now === undefined ? undefined : deadline - now;",
      },
    ],
  },
  related: ["TruncatedText", "DescriptionList", "List"],
  whenToUse:
    "Use onde importa há quanto tempo algo aconteceu, ou quanto falta: feed de atividade, lista de pedidos, comentários, prazos.\n\n- Onde a data exata é o dado (nota fiscal, extrato, relatório), mostre a data com `formatDate` do `useFormat()`.\n- Para registros antigos, limite o relativo com `absoluteAfter`.\n- Para compor a frase inteira ou uma contagem regressiva, use `formatRelative` e `useNow`.",
});
