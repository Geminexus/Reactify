import {
  ArchiveIcon,
  BanknoteIcon,
  CalendarClockIcon,
  ClockIcon,
  PackageCheckIcon,
  RotateCcwIcon,
  TruckIcon,
  XCircleIcon,
} from "lucide-react";

import { StatusBadge, defaultStatusKeys, statusPresets, type StatusMap } from "./status-badge";
import preview from "../../../../.storybook/preview";

// Mapa de uma loja: estado do pedido → cor, ícone e rótulo. Mistura presets do
// kit (só troca o rótulo) com entradas próprias (cor e ícone escolhidos).
const orderStatuses: StatusMap = {
  paid: { color: "success", icon: <BanknoteIcon className="size-3.5" />, label: "Pago" },
  pending: { ...statusPresets.waiting, label: "Pendente" },
  cancelled: { color: "danger", icon: <XCircleIcon className="size-3.5" />, label: "Cancelado" },
  shipped: { color: "progress", icon: <TruckIcon className="size-3.5" />, label: "Enviado" },
};

const meta = preview.meta({
  title: "Dados/StatusBadge",
  component: StatusBadge,
  args: { status: "paid", statuses: orderStatuses, stamp: true },
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["paid", "pending", "cancelled", "shipped", ...defaultStatusKeys],
      description:
        "A chave do status no mapa (o padrão mesclado com `statuses`). Status fora do mapa lança erro.",
    },
    statuses: {
      control: false,
      description:
        "Mapa próprio `status → { color, icon, label }`, mesclado sobre o padrão: chave nova estende, chave padrão sobrescreve.",
    },
    stamp: {
      control: "boolean",
      description: "Carimbo: caixa alta, fio em volta e letra menor, para o estado de um pedido.",
      table: { defaultValue: { summary: "false" } },
    },
    variant: {
      control: "inline-radio",
      options: ["tonal", "flat", "outlined", "text", "plain"],
      description: "Estilo da superfície, como no `Chip`.",
      table: { defaultValue: { summary: "tonal" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Altura e espaçamento, como no `Chip`.",
      table: { defaultValue: { summary: "compact" } },
    },
    appendIcon: {
      control: false,
      description: "Ícone depois do rótulo, como no `Chip`. Decorativo.",
    },
    className: { control: false, description: "Classes extras; vencem as do kit no merge." },
  },
  parameters: {
    docs: {
      description: {
        component: `Preset do \`Chip\` para estado: ícone e rótulo num tom, vindos de um mapa status → cor, ícone e rótulo.

O kit traz um mapa padrão genérico (\`neutral\`, \`running\`, \`waiting\`, \`success\`, \`danger\`, \`muted\`), com os rótulos nas mensagens do kit. A tela passa \`statuses\` para estender (chave nova) ou sobrescrever (chave padrão). \`statusPresets\` dá a cor e o ícone de cada status padrão, para montar o próprio mapa só trocando o rótulo. Um status fora do mapa lança erro com o nome dele: valor desconhecido falha explícito.

Como no \`Chip\`, o rótulo cresce numa linha e, sem espaço, quebra trocando a pílula por cantos de cartão; nunca é cortado. Não há breakpoint: a quebra depende só da largura do contêiner.

**Quando usar**
- \`stamp\` para o estado de um pedido, tarefa ou fatura (o carimbo do formulário).
- Sem \`stamp\`, para um atributo discreto (ativo, rascunho, desativado).
- Na coluna \`status\` da \`DataTable\` e no \`status\` da \`List\`, que repassam \`statuses\`.

**Quando não usar**
- Para contagem ou número: use o texto tabular ou a \`Metric\`.
- Para ação ou filtro removível: o selo não é clicável; use um \`Button\` ou um \`Chip\` com fechar.
- Para aviso da página inteira: use o \`Alert\`.`,
      },
    },
  },
});

export const Playground = meta.story();

export const MapaPadrao = meta.story({
  name: "Mapa padrão",
  parameters: {
    docs: {
      description: {
        story:
          "Os status do kit, com e sem carimbo; o ícone repete o estado sem depender da cor. `running` gira devagar (parado com movimento reduzido).",
      },
    },
  },
  render: () => (
    <div className="grid grid-cols-[auto_auto] items-center gap-x-6 gap-y-3">
      {defaultStatusKeys.map((status) => (
        <div key={status} className="contents">
          <StatusBadge status={status} stamp />
          <StatusBadge status={status} />
        </div>
      ))}
    </div>
  ),
});

export const Pedidos = meta.story({
  name: "Pedidos de uma loja",
  parameters: {
    // Com `centered`, o quadro encolhe ao conteúdo e a linha de largura total vaza
    // pelos dois lados no celular; `padded` dá à linha a largura do quadro.
    layout: "padded",
    docs: {
      description: {
        story:
          "Um mapa próprio (pago, pendente, cancelado, enviado) ao lado do número do pedido. Sem espaço para os dois lado a lado, o carimbo desce para baixo do pedido.",
      },
    },
  },
  render: () => (
    <ul className="flex w-full max-w-md flex-col divide-y divide-border border-y border-border">
      {[
        { number: "Nº 1042", customer: "Padaria Central", status: "paid" },
        { number: "Nº 1043", customer: "Mercearia Dois Irmãos", status: "pending" },
        { number: "Nº 1044", customer: "Floricultura Jardim Novo", status: "shipped" },
        { number: "Nº 1045", customer: "Pet Shop Amigo Fiel", status: "cancelled" },
      ].map((order) => (
        <li
          key={order.number}
          className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3"
        >
          <div className="flex min-w-0 flex-1 basis-24 flex-col">
            <span className="font-mono text-meta text-muted-foreground">{order.number}</span>
            <span className="truncate text-ui">{order.customer}</span>
          </div>
          <StatusBadge status={order.status} statuses={orderStatuses} stamp className="shrink-0" />
        </li>
      ))}
    </ul>
  ),
});

export const MapaEstendido = meta.story({
  name: "Mapa estendido e sobrescrito",
  parameters: {
    docs: {
      description: {
        story:
          "Chaves novas (`archived`, `scheduled`, `returned`) estendem o mapa padrão; `success` sobrescreve o padrão com outro rótulo e ícone. A cor aceita tom do kit ou cor livre (`#7c3aed`), e o contraste da cor livre é de quem a passa.",
      },
    },
    // A cor livre de "Agendada" (`#7c3aed`) é do consumidor e não passa 4.5:1
    // nos dois temas, como a descrição avisa. Os tons do kit têm o contraste
    // coberto pelo `contrast.test.ts` e pelas outras stories do StatusBadge.
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => {
    const statuses: StatusMap = {
      archived: {
        color: "neutral",
        icon: <ArchiveIcon className="size-3.5" />,
        label: "Arquivada",
      },
      scheduled: {
        color: "#7c3aed",
        icon: <CalendarClockIcon className="size-3.5" />,
        label: "Agendada",
      },
      returned: { color: "info", icon: <RotateCcwIcon className="size-3.5" />, label: "Devolvida" },
      success: {
        color: "success",
        icon: <PackageCheckIcon className="size-3.5" />,
        label: "Entregue",
      },
    };
    return (
      <div className="flex flex-wrap items-center gap-3">
        {["archived", "scheduled", "returned", "success", "waiting"].map((status) => (
          <StatusBadge key={status} status={status} statuses={statuses} />
        ))}
      </div>
    );
  },
});

export const Variantes = meta.story({
  name: "Variantes e densidades",
  parameters: {
    docs: {
      description: {
        story: "O preset herda `variant` e `density` do `Chip`; o padrão é `tonal` e `compact`.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-3">
      {(["tonal", "flat", "outlined", "text"] as const).map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-3">
          <StatusBadge status="paid" statuses={orderStatuses} variant={variant} />
          <StatusBadge status="pending" statuses={orderStatuses} variant={variant} />
          <StatusBadge
            status="cancelled"
            statuses={orderStatuses}
            variant={variant}
            density="comfortable"
          />
        </div>
      ))}
    </div>
  ),
});

export const TextosLongos = meta.story({
  name: "Textos longos",
  parameters: {
    docs: {
      description: {
        story:
          "Com espaço, o rótulo cresce numa linha. Sem espaço, quebra dentro da largura do contêiner e a pílula vira cantos de cartão; nunca é cortado.",
      },
    },
  },
  render: () => {
    const statuses: StatusMap = {
      review: {
        color: "warning",
        icon: <ClockIcon className="size-3.5" />,
        label: "Aguardando conferência do setor financeiro",
      },
    };
    return (
      <div className="flex flex-col gap-4">
        <StatusBadge status="review" statuses={statuses} stamp />
        <div className="w-60 border border-dashed border-border p-2">
          <StatusBadge status="review" statuses={statuses} stamp />
        </div>
        <div className="w-60 border border-dashed border-border p-2">
          <StatusBadge status="review" statuses={statuses} />
        </div>
      </div>
    );
  },
});
