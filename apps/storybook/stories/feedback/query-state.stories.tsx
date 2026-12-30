import type { ReactNode } from "react";
import { expect, fn } from "storybook/test";
import { useState } from "react";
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
        component:
          "Decide o que a tela de uma busca mostra: carregando, vazio, erro, sem acesso ou o conteúdo.",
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
        story: "Os cinco estados com a mesma lista de pedidos.",
      },
    },
  },
  render: (args) => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-6">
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

/** A mesma lista com a busca ligando e desligando por um botão. */
function Toggling() {
  const [fetching, setFetching] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        className="self-start text-ui underline"
        onClick={() => setFetching((v) => !v)}
      >
        Alternar busca
      </button>
      <QueryState query={query({ isFetching: fetching, isPlaceholderData: fetching })}>
        {(data) => <OrderList data={data} />}
      </QueryState>
    </div>
  );
}

export const AtualizandoSemEmpurrar = meta.story({
  name: "Atualizando sem empurrar",
  render: () => <Toggling />,
  parameters: {
    docs: {
      description: {
        story:
          "A marca fica por cima, no canto: a nova busca (também com o dado de antes, isPlaceholderData) não move a lista.",
      },
    },
  },
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole("list");
    const top = list.getBoundingClientRect().top;
    await userEvent.click(canvas.getByRole("button", { name: "Alternar busca" }));
    await expect(canvas.getByText("Atualizando")).toBeInTheDocument();
    await expect(list.getBoundingClientRect().top).toBe(top);
  },
});

export const VazioFiltrado = meta.story({
  name: "Vazio filtrado",
  args: { query: query({ data: [] }), filtered: true, onClearFilters: fn() },
  parameters: {
    docs: {
      description: {
        story: "Com `filtered`, o vazio é o de busca sem resultado, com Limpar filtros.",
      },
    },
  },
});

export const AtualizandoEsmaecido = meta.story({
  name: "Atualizando esmaecido",
  args: { query: query({ isFetching: true }), refreshing: "fade" },
  parameters: {
    // O esmaecido é passageiro e marcado com `aria-busy`: o contraste cheio
    // volta com a resposta. A story congela esse meio do caminho.
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
    docs: {
      description: {
        story: '`refreshing="fade"`: o conteúdo esmaece durante a nova busca, sem a marca.',
      },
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
          "`classNames` nas partes (`queryStateParts`): título em caixa alta, descrição apagada e ação em largura cheia; o `className` vai no estado em tela.",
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
