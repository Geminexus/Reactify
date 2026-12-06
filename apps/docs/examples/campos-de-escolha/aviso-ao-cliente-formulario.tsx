import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ notifyCustomer: z.boolean() });

export default function CustomerNoticeForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ notifyCustomer: true }}
      fields={[
        {
          name: "notifyCustomer",
          type: "switch",
          label: "Avisar o cliente a cada mudança de status",
          hint: "Por e-mail e WhatsApp.",
        },
      ]}
      submitLabel="Salvar preferências"
      onSubmit={() => {
        toast.success("Preferências salvas");
      }}
    />
  );
}
