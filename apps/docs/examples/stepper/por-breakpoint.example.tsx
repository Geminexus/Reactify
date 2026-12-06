import { Stepper, toast } from "@geminexus/reactify";

import { etapasDoCheckout } from "./etapas";

// Cada etapa com um painel curto: o layout vertical põe as etapas ao lado dele.
const etapas = etapasDoCheckout.map((etapa) => ({
  ...etapa,
  panel: <p className="text-body">{etapa.description}.</p>,
}));

export default function PorBreakpoint() {
  return (
    <div className="p-4">
      {/* #region layout */}
      <Stepper
        layout={{ base: "horizontal", lg: "vertical" }}
        label="Etapas do pedido"
        steps={etapas}
        defaultValue="entrega"
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
      />
      {/* #endregion */}
    </div>
  );
}
