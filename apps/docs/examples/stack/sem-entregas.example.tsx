import { Button, Stack } from "@geminexus/reactify";
import { CalendarPlusIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

export default function SemEntregas() {
  const [agendada, setAgendada] = useState(false);
  return (
    // `align` e `justify` em `center` centram nos dois eixos.
    <Stack
      align="center"
      justify="center"
      gap="sm"
      className="min-h-64 w-full rounded-lg border border-dashed border-border p-6 text-center"
    >
      <TruckIcon aria-hidden className="size-8 text-muted-foreground" />
      <p className="m-0 font-semibold">
        {agendada ? "Entrega agendada para amanhã, 9h" : "Nenhuma entrega agendada"}
      </p>
      <p className="m-0 max-w-sm text-body text-muted-foreground">
        As entregas do dia aparecem aqui, na ordem da rota.
      </p>
      <Button
        prependIcon={<CalendarPlusIcon aria-hidden />}
        disabled={agendada ? "Já há uma entrega agendada para amanhã." : false}
        onClick={() => setAgendada(true)}
      >
        Agendar entrega
      </Button>
    </Stack>
  );
}
