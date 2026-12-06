import { Button, FormDialog, toast } from "@geminexus/reactify";
import { PencilIcon } from "lucide-react";
import { z } from "zod";

const deliverySchema = z.object({
  receiver: z.string().min(2, "Informe quem recebe."),
  deliverOn: z.date({ error: "Escolha a data." }),
  window: z.enum(["morning", "afternoon"]),
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
});

type Delivery = z.infer<typeof deliverySchema>;

// No app, a busca da entrega na API; aqui, a resposta chega em 1 s.
async function fetchDelivery(): Promise<Delivery> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return {
    receiver: "Marina Lopes",
    deliverOn: new Date(2026, 11, 17),
    window: "morning",
    notes: "Doca dos fundos, tocar a campainha da expedição.",
  };
}

export default function EditDelivery() {
  return (
    <FormDialog
      trigger={<Button prependIcon={<PencilIcon aria-hidden />}>Editar entrega #4821</Button>}
      title="Entrega do pedido #4821"
      schema={deliverySchema}
      loadDefaults={fetchDelivery}
      fields={[
        { name: "receiver", type: "text", label: "Quem recebe" },
        { name: "deliverOn", type: "date", label: "Data", colSpan: { base: 12, md: 6 } },
        {
          name: "window",
          type: "select",
          label: "Janela",
          options: [
            { value: "morning", label: "Manhã, 8h às 12h" },
            { value: "afternoon", label: "Tarde, 13h às 18h" },
          ],
          colSpan: { base: 12, md: 6 },
        },
        { name: "notes", type: "textarea", label: "Observações", rows: 2 },
      ]}
      submitLabel="Salvar entrega"
      onSubmit={async () => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        toast.success("Entrega atualizada");
      }}
    />
  );
}
