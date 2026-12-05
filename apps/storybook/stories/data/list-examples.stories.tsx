import { fn } from "storybook/test";
import {
  CheckIcon,
  CircleCheckIcon,
  CircleDotIcon,
  ClipboardListIcon,
  LoaderCircleIcon,
  MapPinIcon,
  OctagonXIcon,
  PencilIcon,
  RotateCcwIcon,
  StarIcon,
  TruckIcon,
  UserPlusIcon,
} from "lucide-react";

import type { ChipAppearance } from "@geminexus/reactify/components/content/chip/chip";
import {
  List,
  type ListItemContent,
  type ListProps,
} from "@geminexus/reactify/components/data/list/list";
import { StatusStamp } from "./status-stamp";
import preview from "../../.storybook/preview";

/*
 * Listas de ponta a ponta, em domínios diferentes da página principal:
 * tarefas de uma equipe, entregas do dia e escolha de plano em grade.
 */

const success: ListProps<unknown>["query"] = {
  status: "success",
  error: null,
  isFetching: false,
  refetch: fn(),
};

const meta = preview.meta({
  title: "Dados/List/Exemplos",
  parameters: {
    layout: "padded",
    docs: {
      subtitle: "Listas completas em domínios diferentes. As props estão em Dados/List.",
      description: {
        component:
          "Tudo pela largura da lista: abaixo de 640px (`sm`), o carimbo desce para baixo do texto; a grade tem uma coluna, duas a partir de 640px e três a partir de 768px (`md`).",
      },
    },
  },
});

interface TaskRow {
  id: string;
  title: string;
  notes?: string;
  assignee?: string;
  due: string;
  status: "todo" | "doing" | "blocked" | "done";
}

const tasks: TaskRow[] = [
  {
    id: "t1",
    title: "Conferir o inventário do Depósito Sul",
    notes: "Contar as prateleiras A a F e anotar as divergências na planilha do mês.",
    assignee: "Carla Mendonça",
    due: "hoje",
    status: "doing",
  },
  {
    id: "t2",
    title: "Renovar o contrato com a transportadora",
    assignee: "Bruno Takahashi",
    due: "amanhã",
    status: "blocked",
  },
  {
    id: "t3",
    title: "Atualizar as fotos da coleção de verão",
    due: "sex., 11 dez",
    status: "todo",
  },
  {
    id: "t4",
    title: "Enviar o fechamento de novembro ao financeiro",
    assignee: "Ana Lúcia Ferreira",
    due: "ontem",
    status: "done",
  },
];

const taskStatuses = {
  todo: { label: "A fazer", color: "neutral", icon: <CircleDotIcon /> },
  doing: { label: "Em andamento", color: "progress", icon: <LoaderCircleIcon />, loading: true },
  blocked: { label: "Bloqueada", color: "danger", icon: <OctagonXIcon /> },
  done: { label: "Concluída", color: "success", icon: <CircleCheckIcon /> },
} satisfies Record<TaskRow["status"], ChipAppearance>;

export const Tarefas = meta.story({
  name: "Tarefas da equipe",
  render: () => (
    <List
      layout="simple"
      divider="line"
      label="Tarefas"
      items={tasks}
      query={success}
      empty={{ icon: <ClipboardListIcon />, title: "Nenhuma tarefa por aqui" }}
      render={(task) => ({
        id: task.id,
        title: task.title,
        description: task.notes,
        details: (
          <>
            <span>{task.assignee ?? "Sem responsável"}</span>
            <span>Prazo: {task.due}</span>
          </>
        ),
        status: <StatusStamp appearance={taskStatuses[task.status]} />,
        actions: [
          {
            id: "done",
            label: "Concluir",
            icon: <CheckIcon />,
            onSelect: fn(),
            disabled: task.status === "done" ? "A tarefa já está concluída." : false,
          },
          { id: "assign", label: "Atribuir", icon: <UserPlusIcon />, onSelect: fn() },
          { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: fn() },
        ],
      })}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Layout `simple` com fio entre as linhas: título, nota opcional, responsável e prazo no `details`, carimbo de situação (`stamp`, como em toda a vitrine para o estado de um registro) e ações. A ação indisponível diz o motivo.",
      },
    },
  },
});

interface DeliveryRow {
  id: string;
  recipient: string;
  address: string;
  window: string;
  status: "route" | "delivered" | "failed";
}

const deliveries: DeliveryRow[] = [
  {
    id: "d1",
    recipient: "Mercado Bom Preço",
    address: "Rua das Flores, 120 · Centro",
    window: "8h–10h",
    status: "delivered",
  },
  {
    id: "d2",
    recipient: "Padaria Pão Quente",
    address: "Av. Brasil, 2.045 · Jardim América",
    window: "10h–12h",
    status: "route",
  },
  {
    id: "d3",
    recipient: "Farmácia Vida Plena",
    address: "Rua Sete de Setembro, 88, sala 4 · Vila Nova",
    window: "13h–15h",
    status: "failed",
  },
];

const deliveryStatuses = {
  route: { label: "Em rota", color: "progress", icon: <TruckIcon /> },
  delivered: { label: "Entregue", color: "success", icon: <CircleCheckIcon /> },
  failed: { label: "Ausente", color: "danger", icon: <OctagonXIcon /> },
} satisfies Record<DeliveryRow["status"], ChipAppearance>;

const deliveryAccent = { route: "progress", delivered: "success", failed: "danger" } as const;

function deliveryItem(delivery: DeliveryRow): ListItemContent {
  return {
    id: delivery.id,
    title: delivery.recipient,
    description: delivery.address,
    media: <MapPinIcon aria-hidden />,
    accent: deliveryAccent[delivery.status],
    details: <span>Janela {delivery.window}</span>,
    status: <StatusStamp appearance={deliveryStatuses[delivery.status]} />,
    href: `#/entregas/${delivery.id}`,
    actions:
      delivery.status === "failed"
        ? [{ id: "retry", label: "Reagendar", icon: <RotateCcwIcon />, onSelect: fn() }]
        : undefined,
  };
}

export const Entregas = meta.story({
  name: "Entregas do dia",
  render: () => (
    <List
      layout="media"
      divider="inset"
      label="Entregas de hoje"
      items={deliveries}
      query={success}
      empty={{ icon: <TruckIcon />, title: "Nenhuma entrega hoje" }}
      render={deliveryItem}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Layout `media` com fio recuado: a placa do ícone ganha a cor da situação (`accent`), como reforço do carimbo. Só a entrega com ausência tem ação.",
      },
    },
  },
});

interface PlanRow {
  id: string;
  name: string;
  summary: string;
  price: string;
  highlight?: boolean;
}

const plans: PlanRow[] = [
  {
    id: "basic",
    name: "Básico",
    summary: "Uma loja, até 300 pedidos por mês e relatório semanal.",
    price: "R$ 49/mês",
  },
  {
    id: "pro",
    name: "Profissional",
    summary: "Até 3 lojas, pedidos sem limite, estoque por depósito e emissão de nota fiscal.",
    price: "R$ 149/mês",
    highlight: true,
  },
  {
    id: "network",
    name: "Rede",
    summary: "Lojas sem limite, transferência entre depósitos e atendimento dedicado.",
    price: "Sob consulta",
  },
];

export const Planos = meta.story({
  name: "Escolha de plano em grade",
  render: () => (
    <List
      layout="grid"
      label="Planos"
      items={plans}
      query={success}
      empty={{ title: "Nenhum plano disponível" }}
      render={(plan) => ({
        id: plan.id,
        title: plan.name,
        description: plan.summary,
        media: plan.highlight ? <StarIcon aria-hidden /> : undefined,
        details: <span>{plan.price}</span>,
        href: `#/planos/${plan.id}`,
        selected: plan.id === "pro",
      })}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Layout `grid` para escolher entre poucos itens: o plano atual fica escolhido (`selected`). A grade tem uma coluna abaixo de 640px de lista, duas a partir de 640px e três a partir de 768px.",
      },
    },
  },
});

export const PlanosCelular = meta.story({
  ...Planos.input,
  name: "Escolha de plano no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Customizado = meta.story({
  render: () => (
    <List
      layout="media"
      divider="line"
      label="Entregas de hoje"
      items={deliveries}
      query={success}
      empty={{ icon: <TruckIcon />, title: "Nenhuma entrega hoje" }}
      render={deliveryItem}
      className="rounded-xl border border-border"
      classNames={{
        item: "border-l-4 border-l-primary",
        media: "rounded-full",
        actions: "pl-2",
        details: "font-medium",
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`item`, `media`, `actions` e `details`, listadas em `listParts`), somadas às do kit: aqui cada entrega ganha um fio à esquerda, a placa da mídia fica redonda, a janela de entrega vai ao peso 500 e a ponta do carimbo e das ações ganha respiro. A lista (`ul`) segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `List`); no conflito, vence a da instância. O texto do item segue a chave `ListItem`. Abaixo de `sm` (640px de lista) o carimbo desce para baixo do texto; as colunas da grade se trocam por `columns`.",
      },
    },
  },
});
