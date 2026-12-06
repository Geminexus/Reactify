import { useState } from "react";
import { CurrencyField } from "@geminexus/reactify";

// A moeda e o formato vêm do `KitProvider`; o `onChange` recebe o número puro.
export default function CreditLimit() {
  const [limit, setLimit] = useState<number | undefined>(15000);
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <CurrencyField
        label="Limite de crédito"
        clearable
        hint="Revisado a cada 6 meses."
        value={limit}
        onChange={setLimit}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono tabular-nums">{JSON.stringify(limit) ?? "undefined"}</code>
      </p>
    </div>
  );
}
