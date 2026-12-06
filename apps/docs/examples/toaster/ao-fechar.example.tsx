import { Button, toast, type ToastCloseReason } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

const reasons: Record<ToastCloseReason, string> = {
  action: "Desfeito: a entrega #E-207 continua agendada.",
  dismiss: "Dispensado: a entrega #E-207 foi cancelada.",
  timeout: "O tempo acabou: a entrega #E-207 foi cancelada.",
};

export default function OnCloseReason() {
  const [result, setResult] = useState<string>();
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <Button
        color="destructive"
        prependIcon={<Trash2Icon aria-hidden />}
        onClick={() => {
          setResult(undefined);
          // O cancelamento só vale de fato quando o toast sai sem o Desfazer.
          toast("Entrega #E-207 cancelada", {
            action: { label: "Desfazer", onSelect: () => {} },
            onClose: (reason) => setResult(reasons[reason]),
          });
        }}
      >
        Cancelar entrega
      </Button>
      <p role="status" className="min-h-6 text-ui text-muted-foreground">
        {result}
      </p>
    </div>
  );
}
