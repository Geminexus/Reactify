import { Button, Stepper, toast, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { Cabecalho, Carrinho, Entrega, Pagamento, total } from "./paineis";

export default function Assistente() {
  const { formatNumber } = useFormat();
  const [cep, setCep] = useState("01310-100");
  return (
    <div className="w-full">
      <Stepper
        label="Etapas do pedido"
        finishLabel="Concluir pedido"
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
        steps={[
          { id: "carrinho", title: "Carrinho", panel: <Carrinho /> },
          { id: "entrega", title: "Entrega", panel: <Entrega cep={cep} onCepChange={setCep} /> },
          { id: "pagamento", title: "Pagamento", panel: <Pagamento /> },
          {
            id: "confirmacao",
            title: "Confirmação",
            // #region controles
            // Em função, o painel recebe os controles e leva a outra etapa.
            panel: ({ goTo }) => (
              <div className="flex flex-col items-start gap-3">
                <Cabecalho titulo="Revise e confirme" detalhe={`Entrega no CEP ${cep} · Pix`} />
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
