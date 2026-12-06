import { RadioField } from "@geminexus/reactify";

import { deliveryOptions } from "./pedidos";

export default function DeliveryMethod() {
  return (
    <RadioField
      className="w-full max-w-sm"
      label="Forma de entrega"
      options={deliveryOptions}
      defaultValue="standard"
    />
  );
}
