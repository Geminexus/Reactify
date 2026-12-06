import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
});

export default function DeliveryNotesForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{
        notes: "Entregar após as 14h, pela doca 2. Avisar o Sr. Ricardo na portaria.",
      }}
      fields={[
        {
          name: "notes",
          type: "textarea",
          label: "Observações da entrega",
          rows: 3,
          maxRows: 6,
          counter: 200,
        },
      ]}
      submitLabel="Salvar observações"
      onSubmit={() => {
        toast.success("Observações salvas");
      }}
    />
  );
}
