import { NumberField } from "@geminexus/reactify";

export default function ItemQuantity() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <NumberField label="Quantidade" min={1} max={48} defaultValue={6} suffix="cx." />
      <NumberField
        label="Peso bruto"
        controls="hidden"
        precision={2}
        defaultValue={12.5}
        suffix="kg"
        hint="Da etiqueta da caixa."
      />
    </div>
  );
}
