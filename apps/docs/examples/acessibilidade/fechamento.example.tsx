import { Button, ButtonToggle, Card, Chip } from "@geminexus/reactify";
import { PrinterIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

const carriers = [
  { value: "rota-sul", label: "Rota Sul" },
  { value: "expresso-norte", label: "Expresso" },
  { value: "retirada", label: "Retirada" },
];

export default function OrderClosing() {
  const [carrier, setCarrier] = useState<string[]>([]);
  // #region reason
  // O motivo vira a dica no foco e no toque e a descrição acessível do botão.
  const reason = carrier.length === 0 ? "Escolha a transportadora antes de fechar." : undefined;
  // #endregion
  return (
    <Card
      headingLevel={2}
      title="Fechar o pedido #4820"
      subtitle="Padaria Trigo Fino · 3 volumes"
      actions={
        <Chip variant="tonal" color="progress" density="compact">
          Em separação
        </Chip>
      }
      className="w-full max-w-lg"
    >
      <div className="flex flex-col gap-4">
        {/* Uma parada de Tab no grupo; as setas trocam a opção. */}
        <ButtonToggle
          label="Transportadora"
          items={carriers}
          value={carrier}
          onValueChange={setCarrier}
        />
        <div className="flex flex-wrap items-center gap-2">
          {/* #region buttons */}
          <Button color="primary" disabled={reason}>
            Fechar pedido
          </Button>
          <Button size="icon" aria-label="Imprimir etiqueta">
            <PrinterIcon aria-hidden />
          </Button>
          <Button size="icon" aria-label="Cancelar pedido" color="destructive">
            <Trash2Icon aria-hidden />
          </Button>
          {/* #endregion */}
        </div>
      </div>
    </Card>
  );
}
