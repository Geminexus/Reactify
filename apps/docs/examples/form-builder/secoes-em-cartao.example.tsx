import { FormBuilder, rules, toast } from "@geminexus/reactify";
import { z } from "zod";

const deliverySchema = z.object({
  zipCode: rules.cep(),
  city: z.string().min(1, "Informe a cidade."),
  street: z.string().min(1, "Informe a rua."),
  window: z.string({ error: "Escolha a janela de entrega." }),
});

export default function DeliveryCards() {
  return (
    <FormBuilder
      className="w-full max-w-xl"
      // O corpo (FormBody) desenha as seções; o cartão entra pela parte `section`.
      classNames={{ section: "rounded-lg border border-border bg-card p-4" }}
      schema={deliverySchema}
      defaultValues={{
        zipCode: "30140071",
        city: "Belo Horizonte",
        street: "Rua da Bahia, 1148",
      }}
      sections={[
        {
          title: "Endereço de entrega",
          fields: [
            {
              name: "zipCode",
              type: "text",
              label: "CEP",
              mask: "cep",
              colSpan: { base: 12, md: 5 },
            },
            { name: "city", type: "text", label: "Cidade", colSpan: { base: 12, md: 7 } },
            { name: "street", type: "text", label: "Rua e número" },
          ],
        },
        {
          title: "Recebimento",
          fields: [
            {
              name: "window",
              type: "radio",
              label: "Janela de entrega",
              inline: true,
              options: [
                { value: "morning", label: "Manhã", description: "8h às 12h" },
                { value: "afternoon", label: "Tarde", description: "13h às 18h" },
              ],
            },
          ],
        },
      ]}
      submitLabel="Continuar"
      onSubmit={() => {
        toast.success("Endereço salvo");
      }}
    />
  );
}
