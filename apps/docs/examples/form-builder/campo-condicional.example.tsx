import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

// O campo com `show` é opcional no schema (escondido, ele não chega ao
// `onSubmit`); o `refine` o exige só quando a chave está ligada.
const branchSchema = z
  .object({
    branch: z.string().min(1, "Informe a filial."),
    invoiceByEmail: z.boolean().optional(),
    invoiceEmail: z.email("Informe um e-mail válido.").optional(),
  })
  .refine((values) => !values.invoiceByEmail || values.invoiceEmail !== undefined, {
    path: ["invoiceEmail"],
    message: "Informe o e-mail para a nota.",
  });

export default function BranchInvoice() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={branchSchema}
      defaultValues={{ branch: "Loja Centro", invoiceByEmail: false }}
      fields={[
        { name: "branch", type: "text", label: "Filial" },
        { name: "invoiceByEmail", type: "switch", label: "Enviar a nota fiscal por e-mail" },
        {
          name: "invoiceEmail",
          type: "text",
          inputType: "email",
          label: "E-mail para a nota",
          show: (values) => values.invoiceByEmail === true,
        },
      ]}
      submitLabel="Salvar filial"
      onSubmit={(values) => {
        toast.success(
          values.invoiceEmail ? `Nota vai para ${values.invoiceEmail}` : "Filial salva, sem e-mail",
        );
      }}
    />
  );
}
