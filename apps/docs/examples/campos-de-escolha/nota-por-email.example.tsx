import { useState } from "react";
import { CheckboxField } from "@geminexus/reactify";

export default function InvoiceByEmail() {
  // O `onChange` recebe `true` ou `false`.
  const [byEmail, setByEmail] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CheckboxField
        label="Enviar a nota fiscal por e-mail"
        hint="Vai para compras@bompreco.com.br."
        value={byEmail}
        onChange={setByEmail}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{String(byEmail)}</code>
      </p>
    </div>
  );
}
