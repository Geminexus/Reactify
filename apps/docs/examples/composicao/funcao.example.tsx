import { Toggle } from "@geminexus/reactify/primitives";
import { PinIcon } from "lucide-react";

export default function PinOrder() {
  return (
    <Toggle
      variant="outline"
      // A função recebe as props da peça e o estado dela. Espalhe sempre as
      // `props`: sem elas, somem o foco, o teclado e o `aria-pressed`.
      render={(props, state) => (
        <button {...props} type="button">
          <PinIcon aria-hidden className={state.pressed ? "fill-current" : undefined} />
          {state.pressed ? "Fixado no topo" : "Fixar no topo"}
        </button>
      )}
    />
  );
}
