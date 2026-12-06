import { useState } from "react";
import { NumberField } from "@geminexus/reactify";

export default function ItemQuantity() {
  // O `onChange` recebe o número; limpo, `undefined`.
  const [quantity, setQuantity] = useState<number | undefined>(6);
  const [weight, setWeight] = useState<number | undefined>(12.5);
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <NumberField
        label="Quantidade"
        min={1}
        max={48}
        suffix="cx."
        value={quantity}
        onChange={setQuantity}
      />
      <NumberField
        label="Peso bruto"
        controls="hidden"
        precision={2}
        suffix="kg"
        hint="Da etiqueta da caixa."
        clearable
        value={weight}
        onChange={setWeight}
      />
      <p className="m-0 text-meta text-muted-foreground tabular-nums">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(quantity) ?? "undefined"}</code> e{" "}
        <code className="font-mono">{JSON.stringify(weight) ?? "undefined"}</code>
      </p>
    </div>
  );
}
