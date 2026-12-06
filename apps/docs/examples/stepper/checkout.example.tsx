import { Button, Card, Stepper, type StepConfig } from "@geminexus/reactify";
import { useState } from "react";

import { CartPanel, PaymentPanel } from "./paineis";

/** Fechar o pedido leva 1 s, como uma chamada ao servidor. */
const placeOrder = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));

export default function Checkout() {
  const [declined, setDeclined] = useState(true);
  const [placed, setPlaced] = useState(false);
  const steps: StepConfig[] = [
    { id: "carrinho", title: "Carrinho", panel: <CartPanel /> },
    {
      id: "pagamento",
      title: "Pagamento",
      error: declined,
      description: declined ? "Cartão recusado" : undefined,
      panel: declined ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-body">
            O banco recusou o cartão final 4821. Pague com Pix para seguir com o pedido.
          </p>
          <Button variant="outlined" onClick={() => setDeclined(false)}>
            Pagar com Pix
          </Button>
        </div>
      ) : (
        <PaymentPanel />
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
      title={placed ? "Pedido confirmado" : "Finalize o pedido"}
      subtitle="Pedido #4821 · 3 itens"
    >
      {placed ? (
        <p role="status" className="text-body">
          O QR Code do Pix chegou no e-mail do cliente; o pedido sai assim que o pagamento cair.
        </p>
      ) : (
        <Stepper
          label="Etapas do checkout"
          steps={steps}
          defaultValue="pagamento"
          // O pagamento recusado segura a etapa até a pessoa trocar a forma.
          canAdvance={(id) => id !== "pagamento" || !declined}
          finishLabel="Confirmar pedido"
          onFinish={async () => {
            await placeOrder();
            setPlaced(true);
          }}
        />
      )}
    </Card>
  );
}
