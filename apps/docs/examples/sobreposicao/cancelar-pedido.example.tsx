import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from "@geminexus/reactify/primitives";

export default function CancelarPedido() {
  const [open, setOpen] = useState(false);
  const [cancelado, setCancelado] = useState(false);

  return (
    <div className="flex items-center gap-3">
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger render={<Button variant="outline" disabled={cancelado} />}>
          Cancelar pedido
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar o pedido 1042?</AlertDialogTitle>
            <AlertDialogDescription>
              O estoque dos 3 itens volta para o depósito e o cliente recebe um aviso por e-mail.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            {/* A ação não fecha sozinha: o app fecha depois de concluir. */}
            <AlertDialogAction
              color="destructive"
              onClick={() => {
                setCancelado(true);
                setOpen(false);
              }}
            >
              Cancelar pedido
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {cancelado && <span className="text-sm text-muted-foreground">Pedido 1042 cancelado.</span>}
    </div>
  );
}
