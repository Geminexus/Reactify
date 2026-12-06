import { Chip, List, toast, type ChipAppearance } from "@geminexus/reactify";
import {
  CheckIcon,
  CircleCheckIcon,
  CircleDotIcon,
  ClipboardListIcon,
  LoaderCircleIcon,
  OctagonXIcon,
  UserPlusIcon,
} from "lucide-react";
import { useState } from "react";

import { tasks as initialTasks, type TaskStatus } from "./tarefas";

const statuses = {
  todo: { label: "A fazer", color: "neutral", icon: <CircleDotIcon /> },
  doing: { label: "Em andamento", color: "progress", icon: <LoaderCircleIcon /> },
  blocked: { label: "Bloqueada", color: "danger", icon: <OctagonXIcon /> },
  done: { label: "Concluída", color: "success", icon: <CircleCheckIcon /> },
} satisfies Record<TaskStatus, ChipAppearance>;

export default function TeamTasks() {
  const [tasks, setTasks] = useState(initialTasks);
  const finish = (id: string) =>
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, status: "done" } : task)),
    );
  return (
    // #region lista
    <List
      className="w-full"
      label="Tarefas da equipe"
      divider="line"
      items={tasks}
      empty={{ icon: <ClipboardListIcon aria-hidden />, title: "Nenhuma tarefa por aqui" }}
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
        status: (
          <Chip
            variant="stamp"
            density="compact"
            color={statuses[task.status].color}
            prependIcon={statuses[task.status].icon}
          >
            {statuses[task.status].label}
          </Chip>
        ),
        actions: [
          {
            id: "concluir",
            label: "Concluir",
            icon: <CheckIcon aria-hidden />,
            disabled: task.status === "done" ? "A tarefa já está concluída." : false,
            onSelect: () => finish(task.id),
          },
          {
            id: "atribuir",
            label: "Atribuir",
            icon: <UserPlusIcon aria-hidden />,
            onSelect: () => toast(`Escolha quem assume "${task.title}"`),
          },
        ],
      })}
    />
    // #endregion
  );
}
