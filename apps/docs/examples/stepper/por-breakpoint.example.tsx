import { Stepper, toast } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

// Cada etapa com um painel curto: o layout vertical põe as etapas ao lado dele.
const stepsWithPanels = checkoutSteps.map((step) => ({
  ...step,
  panel: <p className="text-body">{step.description}.</p>,
}));

export default function ByBreakpoint() {
  return (
    <div className="w-full p-4">
      {/* #region layout */}
      <Stepper
        layout={{ base: "horizontal", md: "vertical" }}
        label="Etapas do pedido"
        steps={stepsWithPanels}
        defaultValue="entrega"
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
      />
      {/* #endregion */}
    </div>
  );
}
