import { Button, Card, Chip, KitDefaults } from "@geminexus/reactify";
import { CopyIcon, MailIcon, PrinterIcon, TruckIcon } from "lucide-react";

import { pedido } from "./pedido";

// A barra de ações rápidas é compacta e discreta; o resto da tela segue o app.
// `KitDefaults` é também o tipo do objeto de padrões.
const acoesRapidas: KitDefaults = {
  global: { density: "compact" },
  Button: { variant: "text", size: "sm" },
};

// Aninha: dentro da barra, só o envio muda de estilo; a densidade vem de fora.
const destaque: KitDefaults = { Button: { variant: "tonal", color: "primary" } };

export default function PadroesDaArea() {
  return (
    <Card
      title={`Pedido ${pedido.codigo}`}
      subtitle={`${pedido.cliente} · ${pedido.itens} itens`}
      className="w-full"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="tonal" color="success">
            Pago
          </Chip>
          <Button prependIcon={<TruckIcon aria-hidden />}>Agendar entrega</Button>
        </div>
        <KitDefaults value={acoesRapidas}>
          <div
            role="group"
            aria-label="Ações rápidas"
            className="flex flex-wrap items-center gap-1 rounded-md border border-border p-1"
          >
            <Button prependIcon={<PrinterIcon aria-hidden />}>Imprimir</Button>
            <Button prependIcon={<CopyIcon aria-hidden />}>Duplicar</Button>
            <KitDefaults value={destaque}>
              <Button prependIcon={<MailIcon aria-hidden />}>Enviar ao cliente</Button>
            </KitDefaults>
          </div>
        </KitDefaults>
      </div>
    </Card>
  );
}
