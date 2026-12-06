import { Button, Dialog, TextField, toast } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

interface Task {
  id: string;
  title: string;
  assignee: string;
}

const initialTasks: Task[] = [
  { id: "t-101", title: "Conferir o estoque de café", assignee: "Renata Souza" },
  { id: "t-102", title: "Enviar a fatura da Padaria Trigo Fino", assignee: "Diego Martins" },
];

export default function NewTask() {
  const [tasks, setTasks] = useState(initialTasks);
  const [title, setTitle] = useState<string | undefined>();
  const [assignee, setAssignee] = useState<string | undefined>();
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-body font-semibold">Tarefas da semana</p>
        <Dialog
          trigger={
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Nova tarefa
            </Button>
          }
          title="Nova tarefa"
          description="Ela entra na lista de quem for o responsável."
          onSubmit={(_event, { close }) => {
            setTasks((current) => [
              ...current,
              { id: `t-${current.length + 101}`, title: title ?? "", assignee: assignee ?? "" },
            ]);
            setTitle(undefined);
            setAssignee(undefined);
            close();
            toast.success("Tarefa criada");
          }}
          actions={({ close }) => (
            <>
              <Button variant="outlined" color="neutral" onClick={close}>
                Cancelar
              </Button>
              <Button type="submit" variant="flat" color="primary">
                Criar tarefa
              </Button>
            </>
          )}
        >
          <div className="flex flex-col gap-4">
            <TextField label="Título" required value={title} onChange={setTitle} />
            <TextField
              label="Responsável"
              placeholder="Quem vai fazer"
              value={assignee}
              onChange={setAssignee}
            />
          </div>
        </Dialog>
      </div>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {tasks.map((task) => (
          <li key={task.id} className="flex flex-col gap-0.5 px-4 py-3">
            <span className="text-body">{task.title}</span>
            <span className="text-meta text-muted-foreground">
              {task.assignee || "Sem responsável"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
