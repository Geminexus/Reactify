import { TextareaField } from "@geminexus/reactify";

export default function DeliveryNotes() {
  return (
    <TextareaField
      className="w-full max-w-sm"
      label="Observações da entrega"
      rows={3}
      maxRows={6}
      counter={200}
      defaultValue="Entregar após as 14h, pela doca 2. Avisar o Sr. Ricardo na portaria."
    />
  );
}
