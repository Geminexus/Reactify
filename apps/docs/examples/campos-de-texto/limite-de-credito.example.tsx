import { CurrencyField } from "@geminexus/reactify";

// O valor vai como número puro (`15000`); a moeda e o formato vêm do `KitProvider`.
export default function CreditLimit() {
  return (
    <CurrencyField
      className="w-full max-w-xs"
      label="Limite de crédito"
      defaultValue={15000}
      clearable
      hint="Revisado a cada 6 meses."
    />
  );
}
