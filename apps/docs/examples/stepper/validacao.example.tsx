import { Stepper, toast } from "@geminexus/reactify";
import { useState } from "react";

import { CartPanel, POSTAL_CODE, PaymentPanel, ShippingPanel } from "./paineis";

/** A consulta do CEP leva 600 ms, como uma chamada ao serviço de CEP. */
const lookUpPostalCode = () => new Promise((resolve) => setTimeout(resolve, 600));

export default function Validation() {
  const [postalCode, setPostalCode] = useState("");
  const [error, setError] = useState<string>();
  // #region canAdvance
  const canAdvance = async (id: string) => {
    if (id !== "entrega") return true;
    await lookUpPostalCode();
    const valid = POSTAL_CODE.test(postalCode);
    setError(valid ? undefined : "Informe o CEP com 8 dígitos, como 01310-100.");
    return valid;
  };
  // #endregion
  return (
    <div className="w-full">
      <Stepper
        label="Etapas do pedido"
        defaultValue="entrega"
        canAdvance={canAdvance}
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
        steps={[
          { id: "carrinho", title: "Carrinho", panel: <CartPanel /> },
          {
            id: "entrega",
            title: "Entrega",
            panel: (
              <ShippingPanel
                postalCode={postalCode}
                onPostalCodeChange={setPostalCode}
                error={error}
              />
            ),
          },
          { id: "pagamento", title: "Pagamento", panel: <PaymentPanel /> },
        ]}
      />
    </div>
  );
}
