import { Button, Dialog, Kbd, TextField, useShortcut } from "@geminexus/reactify";
import { useRef, useState } from "react";

export default function OrderScreenShortcuts() {
  const searchRef = useRef<HTMLElement>(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);

  // #region atalhos
  // Tecla solta: não dispara enquanto a pessoa digita num campo.
  useShortcut("/", () => searchRef.current?.focus());
  // Com `mod`, vale também com o foco num campo.
  useShortcut("mod+k", () => setNewOrderOpen(true));
  // #endregion

  return (
    <div className="flex flex-col gap-4 p-6">
      <TextField
        ref={searchRef}
        label="Buscar pedido"
        placeholder="Número, cliente ou produto"
        // A dica do atalho fica à vista, no fim do campo.
        slots={{ appendInner: <Kbd keys="/" size="sm" /> }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="flat" color="primary" onClick={() => setNewOrderOpen(true)}>
          Novo pedido
        </Button>
        <span className="flex items-center gap-2 text-meta text-muted-foreground">
          ou pressione <Kbd keys="mod+k" size="sm" />
        </span>
      </div>
      <Dialog
        open={newOrderOpen}
        onOpenChange={setNewOrderOpen}
        title="Novo pedido"
        description="O pedido entra na fila de separação assim que for salvo."
        actions={({ close }) => (
          <>
            <Button onClick={close}>Cancelar</Button>
            <Button variant="flat" color="primary" onClick={close}>
              Criar pedido
            </Button>
          </>
        )}
      >
        <TextField label="Cliente" placeholder="Mercado Bom Preço" />
      </Dialog>
    </div>
  );
}
