import { Button, FormDialog, confirm, toast } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

import { taskFields, taskSchema } from "./tarefa";

const task = {
  title: "Enviar a fatura da Padaria Trigo Fino",
  assignee: "Diego Martins",
  dueDate: new Date(2026, 11, 18),
};

export default function EditTask() {
  // Aberto controlado: o app fecha o diálogo depois de excluir.
  const [open, setOpen] = useState(false);
  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Editar tarefa</Button>}
      title="Editar tarefa"
      schema={taskSchema}
      fields={taskFields}
      defaultValues={task}
      actions={({ submitting }) => (
        <Button
          variant="text"
          color="destructive"
          prependIcon={<Trash2Icon aria-hidden />}
          disabled={submitting ? "Espere a tarefa terminar de ser salva." : false}
          onClick={async () => {
            const confirmed = await confirm({
              title: "Excluir esta tarefa?",
              description: "Ela sai da lista de Diego Martins. Não dá para desfazer.",
              confirmLabel: "Excluir tarefa",
              destructive: true,
            });
            if (!confirmed) return;
            setOpen(false);
            toast("Tarefa excluída");
          }}
        >
          Excluir
        </Button>
      )}
      submitLabel="Salvar tarefa"
      onSubmit={async () => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        toast.success("Tarefa salva");
      }}
    />
  );
}
