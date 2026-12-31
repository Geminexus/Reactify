import { YearField, toast, yearRange, useFormat } from "@geminexus/reactify";

export default function FiscalYear() {
  const { formatDate } = useFormat();
  return (
    <YearField
      className="w-full max-w-xs"
      label="Ano fiscal"
      hint="A loja abriu em 2020."
      min={2020}
      max={2030}
      defaultValue={2026}
      onChange={(year) => {
        // O valor é o número; o que não é ano (texto incompleto) chega como o texto digitado.
        const range = typeof year === "number" ? yearRange(year) : undefined;
        if (range) toast.success(`Balanço até ${formatDate(range.to, "date")}`);
      }}
    />
  );
}
