import { Stepper } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

export default function Layouts() {
  return (
    <div className="flex w-full flex-col gap-10">
      <Stepper label="Etapas do pedido" steps={checkoutSteps} defaultValue="pagamento" />
      <Stepper
        layout="compact"
        label="Etapas do pedido, compacto"
        steps={checkoutSteps}
        defaultValue="pagamento"
      />
      <Stepper
        layout="vertical"
        label="Etapas do pedido, vertical"
        steps={checkoutSteps}
        defaultValue="pagamento"
      />
    </div>
  );
}
