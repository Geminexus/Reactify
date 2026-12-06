import { useState } from "react";
import { AutocompleteField } from "@geminexus/reactify";

import { customers } from "./clientes";

export default function CustomerPicker() {
  // O `onChange` recebe o `value` da opção; limpo, `undefined`.
  const [customerId, setCustomerId] = useState<string | number | undefined>(undefined);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <AutocompleteField
        label="Cliente"
        name="customerId"
        options={customers}
        placeholder="Busque pelo nome"
        clearable
        value={customerId}
        onChange={setCustomerId}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(customerId) ?? "undefined"}</code>
      </p>
    </div>
  );
}
