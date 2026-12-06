import { Button } from "@geminexus/reactify";
import { SendIcon } from "lucide-react";

export default function DisabledReason() {
  return (
    // O motivo mora no `disabled` do Button: a dica abre no mouse, no foco e no
    // toque, e o texto vira a descrição acessível. Não embrulhe num Tooltip.
    <Button
      variant="flat"
      color="primary"
      prependIcon={<SendIcon aria-hidden />}
      disabled="A fatura 2026-0412 ainda não tem nota fiscal emitida."
    >
      Enviar fatura
    </Button>
  );
}
