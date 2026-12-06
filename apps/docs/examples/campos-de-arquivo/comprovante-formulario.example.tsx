import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  receipt: z.array(z.instanceof(File)).min(1, "Anexe o comprovante."),
});

export default function PaymentReceiptForm() {
  return (
    <FormBuilder
      className="w-full max-w-md"
      schema={schema}
      fields={[
        {
          name: "receipt",
          type: "file",
          label: "Comprovante de pagamento",
          accept: ".pdf,image/*",
          maxSize: 5_000_000,
          hint: "PDF ou imagem, até 5 MB.",
        },
      ]}
      submitLabel="Enviar comprovante"
      onSubmit={() => {
        toast.success("Comprovante enviado");
      }}
    />
  );
}
