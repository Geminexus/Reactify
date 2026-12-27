import {
  Timeline,
  timelineParts,
  type TimelineItem,
  type TimelineProps,
} from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import atividadeDoCliente from "../../../examples/timeline/atividade-do-cliente.example.tsx?raw";
import cor from "../../../examples/timeline/cor.example.tsx?raw";
import historicoDoPedido from "../../../examples/timeline/historico-do-pedido.example.tsx?raw";
import rastreioDaEntrega from "../../../examples/timeline/rastreio-da-entrega.example.tsx?raw";
import registroDenso from "../../../examples/timeline/registro-denso.example.tsx?raw";
import tamanho from "../../../examples/timeline/tamanho.example.tsx?raw";

const etapas: TimelineItem[] = [
  { id: "pago", title: "Pagamento aprovado", time: "09:12" },
  {
    id: "enviado",
    title: "Pedido enviado",
    time: "14:40",
    description: "Com a Rota Sul, de Curitiba.",
    current: true,
  },
  { id: "entregue", title: "Entrega", description: "Previsão: sexta-feira.", pending: true },
];

// O Uso desenha as três etapas de um pedido numa largura de cartão.
function EtapasDoPedido(props: Pick<TimelineProps, "color" | "size">) {
  return (
    <div className="w-full max-w-sm">
      <Timeline {...props} items={etapas} />
    </div>
  );
}

export default defineComponentDoc({
  name: "Timeline",
  slug: "timeline",
  category: "dados",
  summary:
    "Sequência de acontecimentos no tempo, ligados por uma linha: o histórico de um pedido, a atividade de um cliente, as etapas de uma entrega.",
  thumbnail: (
    <div className="w-72">
      <Timeline items={etapas} />
    </div>
  ),
  thumbnailScale: 0.75,
  usage: {
    component: EtapasDoPedido,
    codeProps: { items: "etapas" },
    controls: [
      {
        prop: "color",
        kind: "color",
        options: ["primary", "neutral", "info", "success", "warning", "danger"],
        initial: "primary",
      },
      {
        prop: "size",
        kind: "segment",
        options: ["sm", "md"],
        initial: "sm",
        initialIsDefault: true,
      },
    ],
  },
  api: ["Timeline"],
  anatomy: {
    parts: timelineParts,
    labels: {
      root: "Raiz (a lista)",
      item: "Ponto",
      marker: "Marcador",
      line: "Linha até o próximo ponto",
      body: "Corpo",
      title: "Título",
      time: "Quando",
      description: "Detalhe",
      content: "Conteúdo livre",
    },
    render: (classNames) => (
      <div className="w-80 max-w-full">
        <Timeline
          classNames={classNames}
          items={[
            {
              id: "enviado",
              title: "Pedido enviado",
              time: "14:40",
              description: "Com a Rota Sul.",
              icon: <TruckIcon aria-hidden />,
              content: (
                <span className="rounded-md bg-muted px-2 py-1 font-mono text-meta">
                  RS482700BR
                </span>
              ),
            },
            { id: "entregue", title: "Entrega", pending: true },
          ]}
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Tamanho do marcador",
        text: '`size` é <ApiValues of="Timeline.size" />: o ponto de 10px, para o histórico denso, ou o círculo de 28px, que leva o `icon` do ponto. Sem a prop, a peça escolhe: `md` quando algum ponto tem ícone, `sm` quando nenhum tem. No `sm`, o ícone não aparece.',
        example: exampleRef("timeline-tamanho", { "tamanho.tsx": tamanho }, "wide"),
      },
      {
        title: "Cor da linha e do ponto",
        text: '`color` dá o tom de todos os marcadores (padrão <ApiDefault of="Timeline.color" />), e cada ponto troca o seu com `color` no item: um tom do kit ou uma cor CSS.',
        example: exampleRef("timeline-cor", { "cor.tsx": cor }),
      },
    ],
    examples: [
      {
        title: "Rastreio de uma entrega",
        text: "`current` marca o ponto em que a entrega está, com um anel no marcador; `pending` apaga o que ainda não aconteceu. A ordem é a do percurso, do começo ao fim.",
        example: exampleRef("timeline-rastreio-da-entrega", {
          "rastreio-da-entrega.tsx": rastreioDaEntrega,
        }),
      },
      {
        title: "Histórico de um pedido",
        text: "Cada evento com o ícone do tipo e um tom: o verde para o que deu certo, o vermelho para o problema. Com `headingLevel`, o título de cada ponto vira um heading, e a pessoa navega por eles.",
        example: exampleRef("timeline-historico-do-pedido", {
          "historico-do-pedido.tsx": historicoDoPedido,
        }),
      },
      {
        title: "Atividade de um cliente",
        text: "`time` aceita um nó: aqui, o `RelativeTime`. `content` leva conteúdo livre abaixo do detalhe: o comentário num `Card` tonal, o botão do recibo.",
        example: exampleRef("timeline-atividade-do-cliente", {
          "atividade-do-cliente.tsx": atividadeDoCliente,
        }),
      },
      {
        title: "Registro denso",
        text: 'Muitos eventos de uma linha só: `size="sm"`, o tom neutro e menos espaço entre os pontos, por `classNames.body`. Só o que foge do normal ganha cor.',
        example: exampleRef("timeline-registro-denso", { "registro-denso.tsx": registroDenso }),
      },
    ],
  },
  a11y: {
    notes: [
      "É uma lista ordenada (`<ol>`): o leitor de tela anuncia quantos pontos há e a posição de cada um. Os marcadores e a linha são decorativos.",
      'O ponto com `current` leva `aria-current="step"`. O `pending` é só visual: quando importa, diga no texto (“Previsão: sexta-feira”).',
      "O tom e o ícone do marcador não chegam ao leitor de tela: o título do ponto precisa dizer o que aconteceu sem eles (“Item devolvido”, não só o vermelho).",
      "Sem `headingLevel`, o título é texto; com ele, um heading daquele nível. Use quando os pontos são partes da página que a pessoa percorre.",
      "A peça não recebe foco; o que é interativo dentro de `content` (um botão, um link) entra na ordem de Tab normal.",
    ],
  },
  agent: {
    usage: `<Timeline
  items={[
    { id: "pago", title: "Pagamento aprovado", time: "09:12" },
    { id: "enviado", title: "Pedido enviado", time: "14:40", current: true },
    { id: "entregue", title: "Entrega", pending: true },
  ]}
/>`,
  },
  related: ["Stepper", "List", "RelativeTime", "DescriptionList"],
  whenToUse:
    "Use para mostrar o que aconteceu, em ordem, quando a sequência importa: histórico de um pedido, atividade de um cliente, rastreio de uma entrega.\n\n- Para etapas que a pessoa percorre e preenche, use o **Stepper**.\n- Para itens sem ordem no tempo, use a **List**.\n- Para muitos registros com filtro e ordenação, use a **DataTable**.\n- Para um só estado (Em transporte), use o **Chip**.",
});
