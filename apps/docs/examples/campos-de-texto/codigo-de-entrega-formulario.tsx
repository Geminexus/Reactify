import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  code: z.string().length(6, "O código tem 6 dígitos."),
});

// `submitOnComplete` envia o formulário assim que a última casa é preenchida.
export default function DeliveryCodeForm() {
  return (
    <FormBuilder
      schema={schema}
      fields={[
        {
          name: "code",
          type: "otp",
          label: "Código de confirmação da entrega",
          length: 6,
          submitOnComplete: true,
          hint: "O cliente recebeu o código por SMS.",
        },
      ]}
      submitLabel="Confirmar entrega"
      onSubmit={(values) => {
        toast.success(`Entrega confirmada com o código ${values.code}`);
      }}
    />
  );
}
