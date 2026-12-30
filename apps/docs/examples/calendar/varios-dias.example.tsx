import { Calendar, formatPlural, useKit } from "@geminexus/reactify";
import { useState } from "react";

import { HOJE } from "./agenda";

export default function VariosDias() {
  const { locale } = useKit();
  const [plantoes, setPlantoes] = useState<Date[]>([
    new Date(2026, 11, 5),
    new Date(2026, 11, 12),
    new Date(2026, 11, 19),
  ]);
  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar
        label="Plantões de dezembro"
        selection="multiple"
        today={HOJE}
        values={plantoes}
        onValuesChange={setPlantoes}
      />
      <p aria-live="polite" className="m-0 text-ui text-muted-foreground">
        {formatPlural(
          plantoes.length,
          {
            0: "Nenhum plantão marcado.",
            one: "# plantão marcado.",
            other: "# plantões marcados.",
          },
          locale,
        )}
      </p>
    </div>
  );
}
