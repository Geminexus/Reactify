import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  // Com `valueFormat: "iso"`, o campo guarda o texto local "yyyy-MM-ddTHH:mm", sem fuso.
  pickupAt: z.iso.datetime({ local: true, error: "Digite data e hora válidas." }),
});

export default function PickupForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ pickupAt: "2026-12-15T14:30" }}
      fields={[
        {
          name: "pickupAt",
          type: "datetime",
          label: "Retirada na loja",
          valueFormat: "iso",
          min: new Date(2026, 11, 8, 9, 0),
          max: new Date(2026, 11, 20, 18, 0),
          step: 15,
        },
      ]}
      submitLabel="Agendar retirada"
      onSubmit={(values) => {
        toast.success(`Retirada agendada: ${values.pickupAt}`);
      }}
    />
  );
}
