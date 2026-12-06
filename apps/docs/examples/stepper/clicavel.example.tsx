import { Stepper } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

export default function Clickable() {
  // Só as concluídas e a atual viram botão: dá para voltar, não para pular.
  return (
    <Stepper
      clickable="visited"
      label="Etapas do pedido"
      steps={checkoutSteps}
      defaultValue="pagamento"
    />
  );
}
