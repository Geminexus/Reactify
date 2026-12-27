import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  deliveryDate: z.date({ error: "Escolha uma data válida." }),
  // O campo guarda "HH:mm"; texto que não é hora chega como foi digitado e o schema recusa.
  deliveryTime: z.iso.time({ error: "Digite um horário válido." }),
});

export default function DeliveryScheduleForm() {
  return (
    <FormBuilder
      className="w-full max-w-md"
      schema={schema}
      defaultValues={{ deliveryDate: new Date(2026, 11, 15), deliveryTime: "14:30" }}
      fields={[
        { name: "deliveryDate", type: "date", label: "Data da entrega", colSpan: 7 },
        {
          name: "deliveryTime",
          type: "time",
          label: "Horário",
          min: "08:00",
          max: "18:00",
          step: 15,
          colSpan: 5,
        },
      ]}
      submitLabel="Agendar entrega"
      onSubmit={(values) => {
        toast.success(`Entrega agendada para as ${values.deliveryTime}`);
      }}
    />
  );
}
