import { FormBuilder, rules, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  zipCode: rules.cep({ message: "O CEP tem 8 dígitos." }),
  number: z.string().min(1, "Informe o número."),
  // Vazio, o texto chega ao `onSubmit` como `undefined`: o `.optional()` aceita.
  complement: z.string().optional(),
});

export default function DeliveryAddressForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ zipCode: "30140071", number: "1250", complement: "Loja 3" }}
      fields={[
        { name: "zipCode", type: "text", label: "CEP", mask: "cep", autoComplete: "postal-code" },
        { name: "number", type: "text", label: "Número" },
        {
          name: "complement",
          type: "text",
          label: "Complemento",
          hint: "Opcional.",
          clearable: true,
        },
      ]}
      submitLabel="Salvar endereço"
      onSubmit={(values) => {
        toast.success(
          values.complement === undefined
            ? "Endereço salvo, sem complemento"
            : `Endereço salvo: ${values.complement}`,
        );
      }}
    />
  );
}
