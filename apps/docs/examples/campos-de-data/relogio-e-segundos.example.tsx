import { Stack, TimeField } from "@geminexus/reactify";
import { useState } from "react";

export default function ClockFormats() {
  const [alarm, setAlarm] = useState<string | undefined>("14:30");
  return (
    <Stack gap="md" className="w-full max-w-xs">
      {/* Sem `hourCycle`, o relógio segue o `locale` do `KitProvider`; aqui, 12 horas à força. */}
      <TimeField
        label="Lembrete do pedido (12 horas)"
        hourCycle={12}
        value={alarm}
        onChange={setAlarm}
        hint={`O valor segue em 24 horas: ${alarm ?? "vazio"}`}
      />
      {/* Com `seconds`, o valor vira "HH:mm:ss"; `step={false}` tira a lista de horários. */}
      <TimeField label="Início da gravação" seconds step={false} defaultValue="07:45:10" />
    </Stack>
  );
}
