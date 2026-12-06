import { Stepper } from "@geminexus/reactify";

import { etapasDoCheckout } from "./etapas";

export default function Indicador() {
  return (
    <Stepper
      label="Etapas do pedido"
      steps={etapasDoCheckout}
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
