import { DateField, toast, useFormat } from "@geminexus/reactify";

export default function DeliveryDate() {
  const { formatDate } = useFormat();
  return (
    <DateField
      className="w-full max-w-xs"
      label="Data de entrega"
      defaultValue={new Date(2026, 11, 15)}
      clearable
      onChange={(date) => {
        toast.success(date ? `Entrega para ${formatDate(date, "date")}` : "Entrega sem data");
      }}
    />
  );
}
