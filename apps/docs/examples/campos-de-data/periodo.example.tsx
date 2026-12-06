import { DateField } from "@geminexus/reactify";

export default function SalesPeriod() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Período das vendas"
      range
      defaultValue={{ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) }}
      clearable
      hint="O relatório soma os pedidos faturados no período."
    />
  );
}
