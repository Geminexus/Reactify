export type TaskStatus = "todo" | "doing" | "blocked" | "done";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  assignee?: string;
  due: string;
  status: TaskStatus;
}

export const tasks: Task[] = [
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
    notes: "Aguardando a proposta nova da Via Norte, com o frete por região.",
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
