import { useState } from "react";
import { TextField } from "@geminexus/reactify";

export default function DeliveryAddress() {
  // O `onChange` recebe o texto, não o evento; limpo, o campo solto entrega `""`.
  const [complement, setComplement] = useState("Loja 3");
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField label="CEP" mask="cep" defaultValue="30140071" autoComplete="postal-code" />
      <TextField label="Número" defaultValue="1250" />
      <TextField
        label="Complemento"
        hint="Opcional."
        clearable
        value={complement}
        onChange={setComplement}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(complement)}</code>
      </p>
    </div>
  );
}
