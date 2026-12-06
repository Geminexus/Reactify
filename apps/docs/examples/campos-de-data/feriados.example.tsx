import { DateField, type DateHoliday } from "@geminexus/reactify";

const holidays: DateHoliday[] = [
  { date: new Date(2026, 11, 25), name: "Natal" },
  { date: new Date(2027, 0, 1), name: "Confraternização Universal" },
];

// O feriado ganha uma marca e o nome; para bloqueá-lo, use `isDateDisabled`.
export default function YearEndShipping() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Despacho do pedido"
      defaultValue={new Date(2026, 11, 23)}
      holidays={holidays}
      hint="Nos feriados, a transportadora não coleta."
    />
  );
}
