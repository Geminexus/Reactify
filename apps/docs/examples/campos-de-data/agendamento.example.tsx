import { DateField } from "@geminexus/reactify";

// A coleta vale de amanhã até 30 dias à frente, só em dia útil.
const today = new Date();
const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
const lastDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30);
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

export default function PickupSchedule() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Data da coleta"
      min={tomorrow}
      max={lastDay}
      isDateDisabled={isWeekend}
      hint="Dias úteis, nos próximos 30 dias."
    />
  );
}
