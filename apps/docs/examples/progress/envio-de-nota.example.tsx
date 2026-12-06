import { Alert, Button, Card, Progress, useFormat } from "@geminexus/reactify";
import { ReceiptTextIcon, RotateCcwIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { steps } from "./etapas";

export default function InvoiceSending() {
  const { formatNumber } = useFormat();
  // `null`: parado; um número: quantas etapas já terminaram.
  const [done, setDone] = useState<number | null>(null);
  const sending = done !== null && done < steps.length;
  const finished = done === steps.length;

  // O servidor de mentira do exemplo: uma etapa a cada 900 ms.
  useEffect(() => {
    if (!sending) return;
    const timer = setTimeout(() => setDone((current) => (current ?? 0) + 1), 900);
    return () => clearTimeout(timer);
  }, [sending, done]);

  return (
    <Card
      title="Nota fiscal do pedido #4821"
      subtitle="Mercado Bom Preço"
      className="w-full max-w-md"
    >
      <div className="flex flex-col gap-4">
        {done === null && (
          <p className="text-ui text-muted-foreground">
            14 itens, {formatNumber("currency", 1249.9)}. A nota vai à Sefaz e depois ao e-mail do
            cliente.
          </p>
        )}
        {sending && (
          <Progress
            label={steps[done]}
            value={done}
            max={steps.length}
            showValue
            formatValue={(value, max) => `Etapa ${value + 1} de ${max}`}
          />
        )}
        {finished && (
          <Alert tone="success" title="Nota emitida">
            A nota 000.481 foi autorizada e enviada ao cliente.
          </Alert>
        )}
        <div className="flex flex-wrap gap-2">
          {finished ? (
            <Button prependIcon={<RotateCcwIcon aria-hidden />} onClick={() => setDone(null)}>
              Recomeçar
            </Button>
          ) : (
            <Button
              variant="flat"
              color="primary"
              prependIcon={<ReceiptTextIcon aria-hidden />}
              loading={sending}
              onClick={() => setDone(0)}
            >
              Emitir nota
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
