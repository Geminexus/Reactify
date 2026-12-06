import { Button, FormDialog, toast, useFormat } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { taskFields, taskSchema, type Task } from "./tarefa";

// O `id` é do app (no app real, o que a API devolve).
type SavedTask = Task & { id: string };

const initialTasks: SavedTask[] = [
  {
    id: "t-101",
    title: "Conferir o estoque de café",
    assignee: "Renata Souza",
    dueDate: new Date(2026, 11, 15),
  },
  {
    id: "t-102",
    title: "Enviar a fatura da Padaria Trigo Fino",
    assignee: "Diego Martins",
    dueDate: new Date(2026, 11, 18),
  },
];

export default function NewTask() {
  const [tasks, setTasks] = useState(initialTasks);
  const { formatDate } = useFormat();
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-body font-semibold">Tarefas da semana</p>
        <FormDialog
          trigger={
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Nova tarefa
            </Button>
          }
          title="Nova tarefa"
          description="Ela entra na lista de quem for o responsável."
          schema={taskSchema}
          fields={taskFields}
          submitLabel="Criar tarefa"
          onSubmit={async (task) => {
            await new Promise((resolve) => setTimeout(resolve, 600));
            setTasks((current) => [...current, { ...task, id: crypto.randomUUID() }]);
            toast.success("Tarefa criada");
          }}
        />
      </div>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <span className="block text-body">{task.title}</span>
              <span className="text-meta text-muted-foreground">{task.assignee}</span>
            </span>
            <span className="shrink-0 text-meta tabular-nums text-muted-foreground">
              {formatDate(task.dueDate, "date")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
