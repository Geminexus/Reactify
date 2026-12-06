import { useState } from "react";
import { TextareaField } from "@geminexus/reactify";

export default function DeliveryNotes() {
  // O `onChange` recebe o texto a cada tecla.
  const [notes, setNotes] = useState(
    "Entregar após as 14h, pela doca 2. Avisar o Sr. Ricardo na portaria.",
  );
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TextareaField
        label="Observações da entrega"
        rows={3}
        maxRows={6}
        counter={200}
        value={notes}
        onChange={setNotes}
      />
      <p className="m-0 text-meta text-muted-foreground tabular-nums">
        O <code className="font-mono">onChange</code> recebeu {notes.length} caracteres.
      </p>
    </div>
  );
}
