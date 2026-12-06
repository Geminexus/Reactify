import { Stepper } from "@geminexus/reactify";

import { etapasDoCheckout } from "./etapas";

export default function Layouts() {
  return (
    <div className="flex w-full flex-col gap-10">
      <Stepper label="Etapas do pedido" steps={etapasDoCheckout} defaultValue="pagamento" />
      <Stepper
        layout="compact"
        label="Etapas do pedido, compacto"
        steps={etapasDoCheckout}
        defaultValue="pagamento"
      />
      <Stepper
        layout="vertical"
        label="Etapas do pedido, vertical"
        steps={etapasDoCheckout}
        defaultValue="pagamento"
      />
    </div>
  );
}
