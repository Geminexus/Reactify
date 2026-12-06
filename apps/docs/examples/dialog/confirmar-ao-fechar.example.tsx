import { Button, Dialog, TextField, toast } from "@geminexus/reactify";
import { MapPinIcon } from "lucide-react";
import { useState } from "react";

export default function DeliveryAddress() {
  const [saved, setSaved] = useState("Rua das Laranjeiras, 120 · Centro");
  const [draft, setDraft] = useState<string | undefined>(saved);
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <MapPinIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="text-ui font-semibold">Entrega do pedido 4821</p>
          <p className="text-meta text-muted-foreground">{saved}</p>
        </div>
      </div>
      <Dialog
        trigger={
          <Button variant="outlined" color="neutral" onClick={() => setDraft(saved)}>
            Editar endereço
          </Button>
        }
        title="Endereço de entrega"
        description="Vale para o pedido 4821 e para as próximas compras do cliente."
        // Lida na hora de fechar: só pergunta quando o rascunho mudou.
        confirmOnClose={() => draft !== saved}
        actions={({ close }) => (
          <>
            <Button variant="outlined" color="neutral" onClick={close}>
              Cancelar
            </Button>
            <Button
              variant="flat"
              color="primary"
              onClick={() => {
                setSaved(draft ?? "");
                close();
                toast.success("Endereço salvo");
              }}
            >
              Salvar endereço
            </Button>
          </>
        )}
      >
        <TextField label="Rua, número e bairro" value={draft} onChange={setDraft} />
      </Dialog>
    </div>
  );
}
