import { Stepper, toast } from "@geminexus/reactify";
import { useState } from "react";

import { CEP, Carrinho, Entrega, Pagamento } from "./paineis";

/** A consulta do CEP leva 600 ms, como uma chamada ao serviço de CEP. */
const consultar = () => new Promise((resolve) => setTimeout(resolve, 600));

export default function Validacao() {
  const [cep, setCep] = useState("");
  const [erro, setErro] = useState<string>();
  // #region canAdvance
  const canAdvance = async (id: string) => {
    if (id !== "entrega") return true;
    await consultar();
    const valido = CEP.test(cep);
    setErro(valido ? undefined : "Informe o CEP com 8 dígitos, como 01310-100.");
    return valido;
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
          { id: "carrinho", title: "Carrinho", panel: <Carrinho /> },
          {
            id: "entrega",
            title: "Entrega",
            panel: <Entrega cep={cep} onCepChange={setCep} erro={erro} />,
          },
          { id: "pagamento", title: "Pagamento", panel: <Pagamento /> },
        ]}
      />
    </div>
  );
}
