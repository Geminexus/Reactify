import {
  Button,
  Card,
  Chip,
  KitProvider,
  SwitchField,
  type KitDefaults,
} from "@geminexus/reactify";
import { CheckIcon, PrinterIcon } from "lucide-react";
import { useState } from "react";

import { pedido } from "./pedido";

// Constante de módulo: o objeto não muda a cada render.
const padroes: KitDefaults = {
  // O vocabulário comum, para toda peça que o aceita.
  global: { rounded: "full", density: "compact" },
  // Por peça; `block` por breakpoint: a linha toda só no celular.
  Button: { variant: "tonal", block: { mobile: true } },
};

function Pedido() {
  return (
    <Card
      title={`Pedido ${pedido.codigo}`}
      subtitle={`${pedido.cliente} · ${pedido.itens} itens`}
      className="w-full"
      actions={
        <>
          <Button prependIcon={<PrinterIcon aria-hidden />}>Imprimir</Button>
          {/* A prop escrita no uso vence o padrão. */}
          <Button variant="flat" color="primary" prependIcon={<CheckIcon aria-hidden />}>
            Aprovar
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap gap-2">
        <Chip variant="tonal" color="warning">
          Aguardando aprovação
        </Chip>
        <Chip variant="outlined">Entrega expressa</Chip>
      </div>
    </Card>
  );
}

export default function PadroesGlobais() {
  const [ligado, setLigado] = useState(true);
  return (
    <div className="flex w-full flex-col gap-4">
      <SwitchField
        label="Aplicar os padrões do app"
        value={ligado}
        onChange={(valor) => setLigado(valor === true)}
      />
      <KitProvider defaults={ligado ? padroes : undefined}>
        <Pedido />
      </KitProvider>
    </div>
  );
}
