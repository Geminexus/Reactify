import { useState } from "react";
import { SliderField } from "@geminexus/reactify";

const marks = [
  { value: 0, label: "0%" },
  { value: 15, label: "15%" },
  { value: 30, label: "30%" },
];

export default function MaxDiscount() {
  // O `onChange` recebe o número a cada passo do polegar.
  const [discount, setDiscount] = useState<number | undefined>(12);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        marks={marks}
        value={discount}
        onChange={setDiscount}
        formatValue={(value) => `${value}%`}
        hint="Acima disso, o pedido vai para aprovação."
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono tabular-nums">{discount ?? "undefined"}</code>
      </p>
    </div>
  );
}
