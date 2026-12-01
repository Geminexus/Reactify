import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BotIcon, PlusIcon } from "lucide-react";

import { QueryState } from "./query-state";
import type { DataState } from "../../../lib/data-state";
import { Skeleton } from "../skeleton/skeleton";

type Agents = string[];

const agents: Agents = ["Triagem de chamados", "Resumo de execuções", "Conferência de arquivos"];

function query(overrides: Partial<DataState<Agents>>): DataState<Agents> {
  return {
    status: "success",
    data: agents,
    error: null,
    isFetching: false,
    refetch: fn(),
    ...overrides,
  };
}

function AgentList({ data }: { data: Agents }) {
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

const meta = {
  title: "Feedback/QueryState",
  component: QueryState<Agents>,
  args: {
    query: query({}),
    empty: {
      icon: <BotIcon />,
      title: "Nenhum agente ainda",
      description: "Crie o primeiro agente para automatizar uma tarefa.",
      action: { id: "create", label: "Criar agente", icon: <PlusIcon />, onSelect: fn() },
    },
    isEmpty: (data: Agents) => data.length === 0,
    children: (data: Agents) => <AgentList data={data} />,
  },
  argTypes: {
    query: {
      control: "object",
      description:
        "Estado da busca em valores simples (`DataState`: status, data, error, isFetching, refetch).",
    },
    empty: { control: "object", description: "Estado vazio: ícone, título, descrição e ação." },
    isEmpty: { control: false, description: "Diz se o dado carregado conta como vazio." },
    skeleton: { control: false, description: "Esqueleto do conteúdo; sem ele, um bloco genérico." },
    children: { control: false, description: "Desenha o conteúdo a partir do dado." },
  },
  parameters: {
    docs: {
      description: {
        component: `Decide o que a tela de uma query mostra: carregando, sem acesso, erro, vazio ou conteúdo.

**Quando usar**
- Em toda lista ou página que lê uma query do TanStack Query.
- Quando o 403 precisa aparecer como "sem acesso", sem botão de tentar de novo.

**Quando não usar**
- Em ação que o usuário dispara (salvar, excluir): use \`Button loading\` e \`toast\`.
- Para aviso fixo sem relação com carregamento: use \`Alert\`.`,
      },
    },
  },
} satisfies Meta<typeof QueryState<Agents>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Atualizando: Story = {
  args: { query: query({ isFetching: true }) },
  parameters: {
    docs: {
      description: { story: "Com dado em tela e nova busca, o conteúdo fica e aparece a marca." },
    },
  },
};

export const Carregando: Story = {
  args: { query: query({ status: "pending", data: undefined }) },
  render: (args) => (
    <QueryState
      {...args}
      skeleton={
        <div role="status" aria-label="Carregando agentes" className="flex flex-col gap-2">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      }
    />
  ),
};

export const Vazio: Story = { args: { query: query({ data: [] }) } };

export const Erro: Story = {
  args: {
    query: query({
      status: "error",
      data: undefined,
      error: new Error("O servidor não respondeu."),
    }),
  },
};

export const SemAcesso: Story = {
  name: "Sem acesso",
  args: {
    query: query({
      status: "error",
      data: undefined,
      error: Object.assign(new Error("Forbidden"), { problem: { status: 403 } }),
    }),
  },
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
};

export const TextosLongos: Story = {
  name: "Textos longos",
  args: {
    query: query({
      data: [
        "Agente de conferência de notas fiscais eletrônicas de fornecedores internacionais com revisão manual obrigatória",
        "Resumo semanal das execuções com falha por limite de custo em automações de atendimento",
      ],
    }),
  },
};
