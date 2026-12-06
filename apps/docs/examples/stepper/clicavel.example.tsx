import { Stepper } from "@geminexus/reactify";

import { etapasDoCheckout } from "./etapas";

export default function Clicavel() {
  // Só as concluídas e a atual viram botão: dá para voltar, não para pular.
  return (
    <Stepper
      clickable="visited"
      label="Etapas do pedido"
      steps={etapasDoCheckout}
      defaultValue="pagamento"
    />
  );
}
