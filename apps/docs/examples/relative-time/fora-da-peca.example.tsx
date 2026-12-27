import { Card, useFormat, useNow } from "@geminexus/reactify";
import { TimerIcon } from "lucide-react";
import { minute, useOpenedAt } from "./abertura";

export default function CartReservation() {
  const { formatRelative, formatDate } = useFormat();
  // Um passo por segundo, dividido com quem mais pedir o mesmo intervalo.
  // No servidor e antes de hidratar, `now` é `undefined`.
  const now = useNow(1000);
  // A reserva de mentira: 10 minutos a partir de quando a tela abre.
  const openedAt = useOpenedAt();
  const deadline = openedAt === undefined ? undefined : openedAt + 10 * minute;

  const left = now === undefined || deadline === undefined ? undefined : deadline - now;
  const seconds = left === undefined ? undefined : Math.max(0, Math.ceil(left / 1000));

  return (
    <Card
      title="Itens reservados"
      subtitle="Luminária de mesa e cabo de 2 m"
      prependIcon={<TimerIcon aria-hidden />}
      className="w-full max-w-sm"
    >
      {seconds === undefined || deadline === undefined ? (
        <p className="text-ui text-muted-foreground">Calculando o tempo da reserva…</p>
      ) : seconds === 0 ? (
        <p className="text-ui text-muted-foreground">
          A reserva acabou. Adicione os itens de novo.
        </p>
      ) : (
        <div className="flex flex-col gap-1">
          <p className="text-heading text-foreground tabular-nums">
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </p>
          <p className="text-ui text-muted-foreground">
            A reserva acaba {formatRelative(deadline, { now, style: "long" })}, às{" "}
            {formatDate(deadline, "time")}.
          </p>
        </div>
      )}
    </Card>
  );
}
