import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { deliveryOptions } from "./pedidos";

const schema = z.object({
  delivery: z.enum(["pickup", "standard", "express"], { error: "Escolha a forma de entrega." }),
});

export default function DeliveryMethodForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ delivery: "standard" }}
      fields={[
        { name: "delivery", type: "radio", label: "Forma de entrega", options: deliveryOptions },
      ]}
      submitLabel="Continuar"
      onSubmit={() => {
        toast.success("Forma de entrega salva");
      }}
    />
  );
}
