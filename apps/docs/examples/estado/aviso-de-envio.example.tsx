import { toast } from "@geminexus/reactify";
import { Button } from "@geminexus/reactify/primitives";

// O `KitProvider` já monta o host do sonner (o primitivo `Toaster`, com as
// cores do tema): aqui só se dispara o aviso.
export default function ShippingNotice() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast("Pedido #1042 enviado", {
          description: "Chega em 3 dias úteis pela rota norte.",
        })
      }
    >
      Enviar pedido
    </Button>
  );
}
