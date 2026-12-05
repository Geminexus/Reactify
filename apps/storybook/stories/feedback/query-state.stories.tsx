import type { ReactNode } from "react";
import { fn } from "storybook/test";
import { PackageIcon, PlusIcon } from "lucide-react";

import {
  QueryState,
  type EmptyConfig,
} from "@geminexus/reactify/components/feedback/query-state/query-state";
import type { DataStateInput } from "@geminexus/reactify/lib/data-state";
import { Skeleton } from "@geminexus/reactify/components/feedback/skeleton/skeleton";
import preview from "../../.storybook/preview";

type Orders = string[];

const orders: Orders = [
  "Pedido 1042 · Ana Souza",
  "Pedido 1043 · Loja Centro",
  "Pedido 1044 · Bruno Lima",
];

function query(overrides: Partial<DataStateInput<Orders>>): DataStateInput<Orders> {
  return {
    status: "success",
    data: orders,
    error: null,
    isFetching: false,
    refetch: fn(),
    ...overrides,
  };
}

function OrderList({ data }: { data: Orders }) {
  return (
    <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
      {data.map((name) => (
        <li key={name} className="px-4 py-3 text-ui break-words">
          {name}
        </li>
      ))}
    </ul>
  );
}

const emptyOrders: EmptyConfig = {
  icon: <PackageIcon />,
  title: "Nenhum pedido ainda",
  description: "Os pedidos aparecem aqui assim que a loja vender o primeiro.",
  action: { id: "create", label: "Registrar pedido", icon: <PlusIcon />, onSelect: fn() },
};

const orderSkeleton = (
  <div className="flex flex-col gap-2">
    <Skeleton className="h-11 w-full" />
    <Skeleton className="h-11 w-full" />
    <Skeleton className="h-11 w-full" />
  </div>
);

const meta = preview.meta({
  title: "Feedback/QueryState",
  component: QueryState<Orders>,
  args: {
    query: query({}),
    empty: emptyOrders,
    isEmpty: (data: Orders) => data.length === 0,
    children: (data: Orders) => <OrderList data={data} />,
  },
  argTypes: {
    query: {
      control: "object",
      description:
        "Estado da busca (`DataStateInput`): só `status` é obrigatório; o resultado do TanStack Query serve direto.",
    },
    empty: {
      control: "object",
      description: "Estado vazio: ícone, título, descrição e ação. Padrão: `Nenhum item`.",
    },
    isEmpty: {
      control: false,
      description:
        "Diz se o dado carregado conta como vazio. Padrão: lista vazia, null ou undefined.",
    },
    errorMessage: { control: "text", description: "Título do erro; sem ele, o texto do kit." },
    skeleton: {
      control: false,
      description:
        "Esqueleto: um nó (numa região Carregando) ou o objeto de um preset (`{ preset: 'list' }`). Sem ele, um bloco genérico.",
    },
    slots: {
      control: false,
      description: "Conteúdo de cada estado: `loading`, `empty`, `error` e `forbidden`.",
    },
    children: { control: false, description: "Desenha o conteúdo a partir do dado." },
    classNames: {
      control: false,
      description:
        "Classes por parte, somadas às do kit: `icon`, `title`, `description` e `action` (`queryStateParts`). A raiz do estado fica no `className`.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Decide o que a tela de uma busca de dados mostra. Recebe o estado da busca (\`DataState\`: \`status\`, \`data\`, \`error\`, \`isFetching\`, \`refetch\`) e escolhe um destes cinco, sem que cada tela repita a mesma árvore de \`if\`:

| Estado | Quando | O que mostra |
| --- | --- | --- |
| Carregando | \`status: "pending"\`, primeira busca | O \`skeleton\` passado (com o formato do conteúdo) ou um bloco genérico. |
| Vazio | Busca concluída e \`isEmpty(data)\` verdadeiro | Ícone, título, descrição e a ação que resolve (\`empty\`). |
| Sem acesso | Erro com status 403 | Cadeado e "sem acesso", sem "Tentar de novo": repetir não muda a resposta. |
| Erro | Qualquer outro erro | O motivo (o \`detail\` do servidor, nunca a mensagem crua) e "Tentar de novo". |
| Conteúdo | Busca concluída com dado | \`children(data)\`. Numa nova busca o conteúdo fica e aparece "Atualizando". |

Se uma nova busca falha com dado já em tela, o dado fica e um aviso com "Tentar de novo" aparece acima dele.

**Quando usar**
- Em toda lista ou página que lê dados do servidor.
- Quando o 403 precisa aparecer como "sem acesso", sem botão de tentar de novo.

**Quando não usar**
- Em ação que o usuário dispara (salvar, excluir): use \`Button loading\` e \`toast\`.
- Para aviso fixo sem relação com carregamento: use \`Alert\`.`,
      },
    },
  },
});

export const Playground = meta.story();

function StateCell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <header className="flex flex-col gap-1">
        <h3 className="text-title text-foreground">{title}</h3>
        <p className="text-meta text-muted-foreground">{description}</p>
      </header>
      {children}
    </section>
  );
}

const forbidden = Object.assign(new Error("Forbidden"), { problem: { status: 403 } });
const serverDown = Object.assign(new Error("Failed to fetch"), {
  problem: { status: 503, detail: "O servidor de pedidos está em manutenção." },
});

export const Estados = meta.story({
  name: "Estados lado a lado",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Os cinco estados com a mesma lista de pedidos. Abaixo de 768px (`md`) fica uma coluna; de 768px a 1279px, duas; a partir de 1280px (`xl`), três.",
      },
    },
  },
  render: (args) => (
    <div className="grid w-full gap-6 md:grid-cols-2 xl:grid-cols-3">
      <StateCell
        title="Carregando"
        description="Primeira busca: o esqueleto tem o formato do conteúdo."
      >
        <QueryState
          {...args}
          query={query({ status: "pending", data: undefined })}
          skeleton={orderSkeleton}
        />
      </StateCell>
      <StateCell title="Vazio" description="Busca concluída sem itens: o que falta e a ação.">
        <QueryState {...args} query={query({ data: [] })} />
      </StateCell>
      <StateCell title="Sem acesso" description="Erro 403: sem “Tentar de novo”.">
        <QueryState
          {...args}
          query={query({ status: "error", data: undefined, error: forbidden })}
        />
      </StateCell>
      <StateCell title="Erro" description="Outro erro: o motivo do servidor e “Tentar de novo”.">
        <QueryState
          {...args}
          query={query({ status: "error", data: undefined, error: serverDown })}
        />
      </StateCell>
      <StateCell title="Conteúdo" description="Dado carregado: o conteúdo de quem usa.">
        <QueryState {...args} />
      </StateCell>
      <StateCell
        title="Conteúdo atualizando"
        description="Nova busca com dado em tela: o conteúdo fica, com a marca."
      >
        <QueryState {...args} query={query({ isFetching: true })} />
      </StateCell>
    </div>
  ),
});

export const Atualizando = meta.story({
  args: { query: query({ isFetching: true }) },
  parameters: {
    docs: {
      description: { story: "Com dado em tela e nova busca, o conteúdo fica e aparece a marca." },
    },
  },
});

export const Carregando = meta.story({
  args: { query: query({ status: "pending", data: undefined }) },
  render: (args) => <QueryState {...args} skeleton={orderSkeleton} />,
});

export const Vazio = meta.story({ args: { query: query({ data: [] }) } });

export const SoComOStatus = meta.story({
  name: "Só com o status",
  args: {
    query: { status: "success", data: [] },
    empty: undefined,
    isEmpty: undefined,
  },
  parameters: {
    docs: {
      description: {
        story:
          "O mínimo: `status` e `data`. Lista vazia vira o vazio padrão do idioma, sem `isEmpty` nem `empty`.",
      },
    },
  },
});

export const EsqueletoEmPreset = meta.story({
  name: "Esqueleto em preset",
  args: { query: query({ status: "pending", data: undefined }) },
  render: (args) => <QueryState {...args} skeleton={{ preset: "list", rows: 3, avatar: true }} />,
  parameters: {
    docs: {
      description: {
        story: "`skeleton` em objeto desenha um preset do `Skeleton`, que já anuncia o carregando.",
      },
    },
  },
});

export const Erro = meta.story({
  args: {
    query: query({
      status: "error",
      data: undefined,
      error: new Error("O servidor não respondeu."),
    }),
  },
});

export const ErroComDado = meta.story({
  name: "Erro com dado em tela",
  args: { query: query({ status: "error", error: serverDown }) },
  parameters: {
    docs: {
      description: {
        story: "A nova busca falhou: o dado antigo continua, com o aviso e “Tentar de novo”.",
      },
    },
  },
});

export const SemAcesso = meta.story({
  name: "Sem acesso",
  args: {
    query: query({ status: "error", data: undefined, error: forbidden }),
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
});

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: {
    query: query({
      data: [
        "Pedido 1045 · Distribuidora de materiais de construção e acabamento do litoral norte, entrega agendada",
        "Pedido 1046 · Cliente com endereço de entrega extenso e observação sobre portaria e horário",
      ],
    }),
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`icon`, `title`, `description` e `action`, listadas em `queryStateParts`), somadas às do kit: o título em caixa alta, a descrição apagada e a ação em largura cheia. `className` é a raiz do estado em tela (aqui o vazio). As mesmas chaves valem nos padrões (chave `QueryState`); no conflito, vence a da instância.",
      },
    },
  },
  args: {
    query: query({ data: [] }),
    className: "bg-muted/40",
    classNames: {
      icon: "bg-primary/10 text-primary",
      title: "tracking-wide uppercase",
      description: "text-muted-foreground",
      action: "w-full",
    },
  },
});
