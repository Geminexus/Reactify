import { Button, Confirmation, toast } from "@geminexus/reactify";
import { useState } from "react";

export default function CancelOrder() {
  const [status, setStatus] = useState<"aberto" | "cancelado">("aberto");
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-meta text-muted-foreground">Pedido #1093: {status}</p>
      <Confirmation
        trigger={
          <Button
            variant="outlined"
            color="destructive"
            disabled={status === "cancelado" ? "O pedido já foi cancelado." : false}
          >
            Cancelar pedido
          </Button>
        }
        title="Cancelar o pedido #1093?"
        description="O cliente recebe o aviso por e-mail e o estoque dos 3 itens volta para a loja."
        confirmLabel="Cancelar pedido"
        cancelLabel="Manter pedido"
        destructive
        onConfirm={() => {
          setStatus("cancelado");
          toast.success("Pedido #1093 cancelado");
        }}
        // As subpeças do kit, sem trocar o comportamento: a caixa média e o
        // botão de confirmar tonal.
        slotProps={{ dialog: { size: "md" }, confirmButton: { variant: "tonal" } }}
      />
    </div>
  );
}
