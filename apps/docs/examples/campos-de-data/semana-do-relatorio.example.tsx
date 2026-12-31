import { Text, WeekField, toWeekValue, useFormat, weekRange } from "@geminexus/reactify";
import { useState } from "react";

export default function ReportWeek() {
  const { formatDate } = useFormat();
  // A semana de hoje, no formato do campo ("2026-W53").
  const [week, setWeek] = useState<string | undefined>(() => toWeekValue(new Date()));
  // A segunda e o domingo da semana: o período do relatório.
  const range = week ? weekRange(week) : undefined;
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <WeekField
        label="Semana do relatório"
        value={week ?? null}
        onChange={setWeek}
        // Não há relatório de semana que ainda não começou.
        max={toWeekValue(new Date())}
        clearable
      />
      <Text size="meta" color="muted">
        {range
          ? `Entregas de ${formatDate(range.from, "date")} a ${formatDate(range.to, "date")}.`
          : "Escolha a semana para ver as entregas."}
      </Text>
    </div>
  );
}
