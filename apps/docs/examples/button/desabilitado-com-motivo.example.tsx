import { Button } from "@geminexus/reactify";
import { PackageIcon, ReceiptTextIcon } from "lucide-react";

export default function ReservaDeEstoque() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="flat"
        color="primary"
        prependIcon={<PackageIcon aria-hidden />}
        disabled="Sem estoque no depósito. Chega na sexta, dia 12."
      >
        Reservar produto
      </Button>
      <Button
        prependIcon={<ReceiptTextIcon aria-hidden />}
        disabled="Selecione ao menos um pedido na lista."
      >
        Emitir 0 faturas
      </Button>
    </div>
  );
}
