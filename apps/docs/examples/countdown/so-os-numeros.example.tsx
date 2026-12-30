import { Progress, useCountdown } from "@geminexus/reactify";

import { minute, useDeadline } from "./prazo";

const total = 15 * minute;

export default function SoOsNumeros() {
  const closesAt = useDeadline(total - 2 * minute);
  // O hook entrega os números; o desenho é do app.
  const { minutes, seconds, remaining, done, pending } = useCountdown(closesAt, {
    units: ["minutes", "seconds"],
  });
  if (pending) return null;
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-baseline justify-between text-ui">
        <span className="font-medium text-foreground">Carrinho reservado</span>
        <span className="text-muted-foreground tabular-nums">
          {done ? "Reserva encerrada" : `${minutes} min ${String(seconds).padStart(2, "0")} s`}
        </span>
      </div>
      <Progress value={(remaining / total) * 100} showValue={false} aria-label="Tempo da reserva" />
    </div>
  );
}
