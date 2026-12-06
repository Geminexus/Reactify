import { Stepper } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

export default function Indicator() {
  return (
    <Stepper
      label="Etapas do pedido"
      steps={checkoutSteps}
      defaultValue="entrega"
      // #region slot
      // A bolinha mostra uma letra; concluída, segue o ✓ do kit.
      slots={{
        indicator: ({ index, status }, renderDefault) =>
          status === "done" ? renderDefault() : String.fromCharCode(65 + index),
      }}
      // #endregion
    />
  );
}
