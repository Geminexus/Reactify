import { TagsField, toast } from "@geminexus/reactify";

// As etiquetas mais usadas na loja; texto fora da lista também entra.
const commonTags = ["Frágil", "Urgente", "Presente", "Retirada na loja", "Pago na entrega"];

export default function OrderTags() {
  return (
    <TagsField
      className="w-full max-w-sm"
      label="Etiquetas do pedido"
      hint="Enter ou vírgula criam a etiqueta; Backspace tira a última."
      suggestions={commonTags}
      defaultValue={["Frágil"]}
      clearable
      onChange={(tags) => {
        toast.success(tags.length > 0 ? `Etiquetas: ${tags.join(", ")}` : "Pedido sem etiquetas");
      }}
    />
  );
}
