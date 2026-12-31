import { MonthField, monthRange, toast, useFormat } from "@geminexus/reactify";

export default function BillingMonth() {
  const { formatDate } = useFormat();
  return (
    <MonthField
      className="w-full max-w-xs"
      label="Competência"
      hint="O mês a que a fatura se refere."
      // Só meses de 2026: fora disso, a célula fica desabilitada e o digitado mostra o limite.
      min="2026-01"
      max="2026-12"
      defaultValue="2026-12"
      clearable
      onChange={(month) => {
        // O valor é o texto "yyyy-MM"; o `monthRange` dá o primeiro e o último dia.
        const range = month ? monthRange(month) : undefined;
        toast.success(
          range
            ? `Faturas de ${formatDate(range.from, "date")} a ${formatDate(range.to, "date")}`
            : "Faturas de qualquer mês",
        );
      }}
    />
  );
}
