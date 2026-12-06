import { FormBuilder, rules, toast } from "@geminexus/reactify";
import { z } from "zod";

const contactSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  zipCode: rules.cep({ message: "O CEP tem 8 dígitos." }),
  phone: rules.phone({ required: false, message: "Informe o telefone com DDD." }),
});

export default function ContactValidation() {
  return (
    <FormBuilder
      className="w-full max-w-xl"
      schema={contactSchema}
      validateOn="blur"
      defaultValues={{ email: "compras@bompreco", zipCode: "3014071" }}
      sections={[
        {
          title: "Contato",
          fields: [
            {
              name: "email",
              type: "text",
              inputType: "email",
              label: "E-mail",
              colSpan: { base: 12, md: 6 },
            },
            {
              name: "zipCode",
              type: "text",
              label: "CEP",
              mask: "cep",
              colSpan: { base: 12, md: 6 },
            },
            {
              name: "phone",
              type: "text",
              label: "Telefone",
              mask: "phone",
              hint: "Com DDD.",
              colSpan: { base: 12, md: 6 },
            },
          ],
        },
      ]}
      submitLabel="Salvar contato"
      onSubmit={() => {
        toast.success("Contato salvo");
      }}
    />
  );
}
