import { Button, Progress, toast } from "@geminexus/reactify";
import { ReceiptTextIcon } from "lucide-react";
import { useState } from "react";

import { steps } from "./etapas";

const id = "nota-4821";

export default function InvoiceSendingToast() {
  const [sending, setSending] = useState(false);

  // Um toast só, com o mesmo `id`: cada etapa o troca, e o sucesso fecha a série.
  function send(step = 0) {
    if (step === steps.length) {
      toast.success("Nota 000.481 emitida", {
        id,
        description: "Autorizada e enviada ao cliente.",
      });
      setSending(false);
      return;
    }
    toast.loading("Emitindo a nota do pedido #4821", {
      id,
      description: (
        <Progress label={steps[step]} value={step} max={steps.length} size="sm" className="mt-2" />
      ),
    });
    setTimeout(() => send(step + 1), 900);
  }

  return (
    <Button
      variant="flat"
      color="primary"
      prependIcon={<ReceiptTextIcon aria-hidden />}
      loading={sending}
      onClick={() => {
        setSending(true);
        send();
      }}
    >
      Emitir nota
    </Button>
  );
}
