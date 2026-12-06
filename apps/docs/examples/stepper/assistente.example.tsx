import { Button, Stepper, toast, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { CartPanel, PanelHeader, PaymentPanel, ShippingPanel, total } from "./paineis";

export default function Wizard() {
  const { formatNumber } = useFormat();
  const [postalCode, setPostalCode] = useState("01310-100");
  return (
    <div className="w-full">
      <Stepper
        label="Etapas do pedido"
        finishLabel="Concluir pedido"
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
        steps={[
          { id: "carrinho", title: "Carrinho", panel: <CartPanel /> },
          {
            id: "entrega",
            title: "Entrega",
            panel: <ShippingPanel postalCode={postalCode} onPostalCodeChange={setPostalCode} />,
          },
          { id: "pagamento", title: "Pagamento", panel: <PaymentPanel /> },
          {
            id: "confirmacao",
            title: "Confirmação",
            // #region controles
            // Em função, o painel recebe os controles e leva a outra etapa.
            panel: ({ goTo }) => (
              <div className="flex flex-col items-start gap-3">
                <PanelHeader
                  title="Revise e confirme"
                  detail={`Entrega no CEP ${postalCode} · Pix`}
                />
                <p className="text-heading tabular-nums">{formatNumber("currency", total)}</p>
                <Button variant="text" onClick={() => goTo("entrega")}>
                  Trocar o endereço
                </Button>
              </div>
            ),
            // #endregion
          },
        ]}
      />
    </div>
  );
}
