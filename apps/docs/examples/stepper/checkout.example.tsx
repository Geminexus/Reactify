import { Button, Card, Stepper, type StepConfig } from "@geminexus/reactify";
import { useState } from "react";

import { Carrinho, Pagamento } from "./paineis";

/** Fechar o pedido leva 1 s, como uma chamada ao servidor. */
const fecharPedido = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));

export default function Checkout() {
  const [recusado, setRecusado] = useState(true);
  const [fechado, setFechado] = useState(false);
  const etapas: StepConfig[] = [
    { id: "carrinho", title: "Carrinho", panel: <Carrinho /> },
    {
      id: "pagamento",
      title: "Pagamento",
      error: recusado,
      description: recusado ? "Cartão recusado" : undefined,
      panel: recusado ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-body">
            O banco recusou o cartão final 4821. Pague com Pix para seguir com o pedido.
          </p>
          <Button variant="outlined" onClick={() => setRecusado(false)}>
            Pagar com Pix
          </Button>
        </div>
      ) : (
        <Pagamento />
      ),
    },
    {
      id: "confirmacao",
      title: "Confirmação",
      panel: <p className="text-body">Revise o endereço e o pagamento e feche o pedido.</p>,
    },
  ];
  return (
    <Card
      className="w-full"
      title={fechado ? "Pedido confirmado" : "Finalize o pedido"}
      subtitle="Pedido #4821 · 3 itens"
    >
      {fechado ? (
        <p role="status" className="text-body">
          O QR Code do Pix chegou no e-mail do cliente; o pedido sai assim que o pagamento cair.
        </p>
      ) : (
        <Stepper
          label="Etapas do checkout"
          steps={etapas}
          defaultValue="pagamento"
          // O pagamento recusado segura a etapa até a pessoa trocar a forma.
          canAdvance={(id) => id !== "pagamento" || !recusado}
          finishLabel="Confirmar pedido"
          onFinish={async () => {
            await fecharPedido();
            setFechado(true);
          }}
        />
      )}
    </Card>
  );
}
