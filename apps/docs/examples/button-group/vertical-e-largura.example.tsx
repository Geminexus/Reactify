import { Button, ButtonGroup } from "@geminexus/reactify";
import { FileTextIcon, PrinterIcon, TruckIcon } from "lucide-react";

export default function VerticalELargura() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      {/* `block`: a largura toda, em partes iguais. */}
      <ButtonGroup label="Decisão sobre o pedido 1042" variant="tonal" block>
        <Button>Aprovar</Button>
        <Button>Devolver</Button>
        <Button>Recusar</Button>
      </ButtonGroup>
      {/* `vertical`: empilhados, na largura do maior. */}
      <ButtonGroup label="Documentos do pedido" orientation="vertical">
        <Button prependIcon={<FileTextIcon aria-hidden />}>Nota fiscal</Button>
        <Button prependIcon={<TruckIcon aria-hidden />}>Etiqueta de envio</Button>
        <Button prependIcon={<PrinterIcon aria-hidden />}>Romaneio</Button>
      </ButtonGroup>
    </div>
  );
}
