import { Button, Confirmation, toast } from "@geminexus/reactify";
import { ArchiveIcon } from "lucide-react";
import { useState } from "react";

export default function ArchiveTasks() {
  const [done, setDone] = useState(12);
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-meta text-muted-foreground tabular-nums">
        {done} tarefas concluídas no quadro
      </p>
      <Confirmation
        trigger={
          <Button
            variant="outlined"
            color="neutral"
            prependIcon={<ArchiveIcon aria-hidden />}
            disabled={done === 0 ? "Não há tarefa concluída para arquivar." : false}
          >
            Arquivar concluídas
          </Button>
        }
        title="Arquivar as tarefas concluídas?"
        description="Elas saem do quadro e ficam no arquivo do projeto, de onde dá para restaurar."
        confirmLabel="Arquivar tarefas"
        cancelLabel="Manter no quadro"
        // Em `Promise`, a caixa espera carregando e fecha quando ela resolve.
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          toast.success(`${done} tarefas arquivadas`);
          setDone(0);
        }}
      />
    </div>
  );
}
