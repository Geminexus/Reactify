import { useState } from "react";
import { RadioField } from "@geminexus/reactify";

import { deliveryOptions } from "./pedidos";

export default function DeliveryMethod() {
  // O `onChange` recebe o `value` da opção marcada.
  const [delivery, setDelivery] = useState<string | number | undefined>("standard");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        value={delivery}
        onChange={setDelivery}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(delivery) ?? "undefined"}</code>
      </p>
    </div>
  );
}
