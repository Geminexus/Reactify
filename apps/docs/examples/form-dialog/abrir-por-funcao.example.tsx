import { ActionBar, List, ListItem, openFormDialog, useFormat } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { taskFields, taskSchema, type Task } from "./tarefa";

// No app, a chamada à API; aqui, a resposta chega em 0,8 s.
async function createTask(task: Task) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return task;
}

export default function TasksByFunction() {
  const { formatDate } = useFormat();
  const [tasks, setTasks] = useState<Task[]>([]);
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <ActionBar
        primaryAction={{
          id: "new-task",
          label: "Nova tarefa",
          icon: <PlusIcon aria-hidden />,
          // Sem `open`, sem `useState` e sem `<FormDialog>` na árvore: a
          // função abre o formulário e devolve os valores (ou `undefined`
          // se a pessoa cancelar). A ação fica em andamento enquanto isso.
          onSelect: async () => {
            const task = await openFormDialog({
              title: "Nova tarefa",
              submitLabel: "Criar tarefa",
              schema: taskSchema,
              fields: taskFields,
              // Grava com o diálogo aberto: o botão gira e o erro do
              // servidor aparece nos campos.
              onSubmit: async (values) => {
                await createTask(values);
              },
            });
            if (task) setTasks((current) => [...current, task]);
          },
        }}
      />
      {tasks.length === 0 ? (
        <p className="text-body text-muted-foreground">Nenhuma tarefa ainda. Crie a primeira.</p>
      ) : (
        <List
          label="Tarefas criadas"
          items={tasks}
          getItemId={(task) => `${task.title}-${task.dueDate.getTime()}`}
          renderItem={(task) => (
            <ListItem
              title={task.title}
              description={`${task.assignee}, até ${formatDate(task.dueDate, "date")}`}
            />
          )}
        />
      )}
    </div>
  );
}
