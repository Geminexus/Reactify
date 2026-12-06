import { useState } from "react";
import { DateField } from "@geminexus/reactify";

// O valor viaja como o texto `yyyy-MM-dd`, que a API guarda: sem passar por UTC.
export default function InvoiceDueDate() {
  const [dueDate, setDueDate] = useState<string | undefined>("2026-12-28");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <DateField
        label="Vencimento da fatura"
        valueFormat="iso"
        value={dueDate}
        onChange={setDueDate}
        clearable
      />
      <p className="m-0 text-meta text-muted-foreground">
        Vai à API como <code className="font-mono tabular-nums">{dueDate ?? "undefined"}</code>
      </p>
    </div>
  );
}
