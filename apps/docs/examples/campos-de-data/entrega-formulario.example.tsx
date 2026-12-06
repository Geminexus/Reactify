import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  deliveryDate: z.date({ error: "Escolha uma data válida." }),
});

export default function DeliveryDateForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ deliveryDate: new Date(2026, 11, 15) }}
      fields={[{ name: "deliveryDate", type: "date", label: "Data de entrega", clearable: true }]}
      submitLabel="Agendar entrega"
      onSubmit={() => {
        toast.success("Entrega agendada");
      }}
    />
  );
}
