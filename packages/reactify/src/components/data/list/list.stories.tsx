import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BotIcon, CopyIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { List, type ListItemContent, type ListProps } from "./list";
import type { StatusTone } from "../status-badge/status-badge";

interface AgentRow {
  id: string;
  name: string;
  description: string;
  model: string;
  runs: number;
  status: "active" | "draft" | "disabled";
}

const agents: AgentRow[] = [
  {
    id: "ag_1",
    name: "Atendente",
    description: "Responde dúvidas dos clientes com base na central de ajuda.",
    model: "Modelo rápido",
    runs: 1284,
    status: "active",
  },
  {
    id: "ag_2",
    name: "Analista de vendas",
    description: "Resume as vendas do dia e aponta desvios em relação à meta.",
    model: "Modelo avançado",
    runs: 312,
    status: "active",
  },
  {
    id: "ag_3",
    name: "Conferente",
    description: "Confere notas fiscais contra os pedidos de compra.",
    model: "Modelo avançado",
    runs: 87,
    status: "draft",
  },
  {
    id: "ag_4",
    name: "Curador",
    description: "Seleciona as notícias do setor e envia o resumo da manhã.",
    model: "Modelo rápido",
    runs: 0,
    status: "disabled",
  },
];

const statusLabel: Record<AgentRow["status"], string> = {
  active: "Ativo",
  draft: "Rascunho",
  disabled: "Desativado",
};
const statusTone: Record<AgentRow["status"], StatusTone> = {
  active: "success",
  draft: "neutral",
  disabled: "muted",
};
const runsFormat = new Intl.NumberFormat("pt-BR");

function toItem(agent: AgentRow): ListItemContent {
  return {
    id: agent.id,
    title: agent.name,
    description: agent.description,
    media: <BotIcon aria-hidden />,
    meta: (
      <>
        <span>{agent.model}</span>
        <span>{runsFormat.format(agent.runs)} execuções</span>
      </>
    ),
    status: { tone: statusTone[agent.status], label: statusLabel[agent.status] },
    href: `#/agentes/${agent.id}`,
    actions: [
      { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: fn() },
      { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
      {
        id: "delete",
        label: "Excluir agente",
        icon: <Trash2Icon />,
        destructive: true,
        onSelect: fn(),
      },
    ],
  };
}

const success: ListProps<AgentRow>["query"] = {
  status: "success",
  error: null,
  isFetching: false,
  refetch: fn(),
};

const meta = {
  title: "Dados/List",
  component: List<AgentRow>,
  args: {
    variant: "media",
    items: agents,
    render: toItem,
    query: success,
    label: "Agentes",
    empty: {
      icon: <BotIcon />,
      title: "Nenhum agente ainda",
      description: "Crie um agente para conversar com ele ou usá-lo numa automação.",
      action: { id: "new", label: "Criar agente", icon: <PlusIcon />, onSelect: fn() },
    },
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["simple", "media", "grid"],
      description:
        "`simple`: linhas com pauta. `media`: linhas com ícone ou miniatura. `grid`: cartões em grade.",
    },
    items: { control: "object", description: "Registros a listar." },
    render: {
      control: false,
      description: "Converte o registro no conteúdo do item (`ListItemContent`).",
    },
    query: { control: "object", description: "Estado da busca: carregando, erro, atualizando." },
    empty: { control: "object", description: "O que a lista vazia mostra e a ação que resolve." },
    label: { control: "text", description: "Nome acessível da lista." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Lista de registros por configuração, em três variantes sobre a mesma base. Carregando, vazio e erro vêm do \`QueryState\`.

**Quando usar**
- \`simple\` para listas curtas sem imagem (arquivos de uma execução, versões).
- \`media\` quando o ícone ou a miniatura ajuda a reconhecer (agentes, conectores).
- \`grid\` para escolher entre poucos itens visuais (modelos de automação, skills).

**Quando não usar**
- Para comparar colunas, ordenar ou filtrar: use a \`DataTable\`.
- Para a conversa do chat: use os componentes de conversa.`,
      },
    },
  },
} satisfies Meta<typeof List<AgentRow>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Simples: Story = { name: "Simples", args: { variant: "simple" } };

export const ComMidia: Story = { name: "Com mídia", args: { variant: "media" } };

export const Grade: Story = { name: "Grade", args: { variant: "grid" } };

export const Carregando: Story = { args: { query: { ...success, status: "pending" }, items: [] } };

export const Vazio: Story = { args: { items: [] } };

export const Erro: Story = {
  args: {
    items: [],
    query: { ...success, status: "error", error: new Error("O servidor não respondeu.") },
  },
};

export const Atualizando: Story = {
  parameters: {
    docs: {
      description: {
        story: "Nova busca com dado em tela: os itens ficam e aparece a marca “Atualizando”.",
      },
    },
  },
  args: { query: { ...success, isFetching: true } },
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
};

const longAgents: AgentRow[] = [
  {
    id: "ag_long",
    name: "Assistente de conciliação bancária das filiais da região Centro-Oeste com integração ao ERP",
    description:
      "Concilia os extratos de todas as contas das filiais, cruza com os lançamentos do ERP, aponta divergências acima do limite configurado e prepara o relatório para a controladoria revisar antes do fechamento.",
    model: "Modelo avançado com raciocínio estendido",
    runs: 48_210,
    status: "active",
  },
  ...agents.slice(1),
];

export const TextosLongos: Story = {
  name: "Textos longos",
  parameters: {
    docs: {
      description: {
        story: "Título e descrição quebram linha inteiros, sem corte.",
      },
    },
  },
  args: { items: longAgents },
};

export const TextosLongosCelular: Story = {
  name: "Textos longos no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { items: longAgents, variant: "grid" },
};

const extraAgents: AgentRow[] = [
  {
    id: "ag_5",
    name: "Revisor de contratos",
    description: "Aponta cláusulas fora do padrão antes da assinatura.",
    model: "Modelo avançado",
    runs: 12,
    status: "draft",
  },
  {
    id: "ag_6",
    name: "Agendador",
    description: "Marca reuniões a partir dos pedidos que chegam por e-mail.",
    model: "Modelo rápido",
    runs: 540,
    status: "active",
  },
];

/** Dona dos itens na story: acrescenta no meio e tira o segundo item. */
function ListWithPresence(args: ListProps<AgentRow>) {
  const [items, setItems] = useState(args.items);
  const pool = [...agents, ...extraAgents].filter(
    (agent) => !items.some((item) => item.id === agent.id),
  );
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Button
          variant="outlined"
          color="neutral"
          disabled={pool.length === 0}
          onClick={() =>
            setItems((current) => [...current.slice(0, 1), pool[0], ...current.slice(1)])
          }
        >
          Adicionar
        </Button>
        <Button
          variant="outlined"
          color="neutral"
          disabled={items.length === 0}
          onClick={() =>
            setItems((current) => current.filter((_, index) => index !== 1 % current.length))
          }
        >
          Remover
        </Button>
      </div>
      <List {...args} items={items} />
    </div>
  );
}

export const ItensQueEntramESaem: Story = {
  name: "Itens que entram e saem",
  parameters: {
    docs: {
      description: {
        story:
          "O item novo entra com fade e 4px de subida; o removido sai com fade e os vizinhos se reacomodam. Os itens da primeira renderização não animam.",
      },
    },
  },
  render: (args) => <ListWithPresence {...args} />,
};
