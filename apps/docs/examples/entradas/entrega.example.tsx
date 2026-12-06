import { Calendar } from "@geminexus/reactify/primitives";
import { useState } from "react";

export default function DeliveryDay() {
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 11, 15));
  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={setDay}
      defaultMonth={new Date(2026, 11, 1)}
      disabled={{ dayOfWeek: [0] }}
      holidays={[{ date: new Date(2026, 11, 25), name: "Natal" }]}
      className="rounded-lg border border-border"
    />
  );
}
