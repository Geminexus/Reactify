import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  password: z.string().min(8, "Use pelo menos 8 caracteres."),
});

export default function PortalPasswordForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      validateOn="blur"
      fields={[
        {
          name: "password",
          type: "secret",
          label: "Senha do portal do cliente",
          revealable: true,
          hint: "Pelo menos 8 caracteres.",
        },
      ]}
      submitLabel="Criar acesso"
      onSubmit={() => {
        toast.success("Acesso criado");
      }}
    />
  );
}
