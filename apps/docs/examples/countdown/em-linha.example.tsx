import { Card, Countdown } from "@geminexus/reactify";

import { hour, minute, useDeadline } from "./prazo";

export default function EmLinha() {
  const expiresAt = useDeadline(1 * hour + 29 * minute);
  const pickupAt = useDeadline(26 * hour);
  return (
    <Card title="Pedido 4F2A9C" subtitle="Aguardando o pagamento" className="w-full max-w-md">
      <div className="flex flex-col gap-2 text-body">
        <p className="m-0">
          {/* Só horas e minutos: o minuto arredonda para cima. */}O código do Pix expira em{" "}
          <Countdown to={expiresAt} layout="inline" units={["hours", "minutes"]} />.
        </p>
        <p className="m-0 text-muted-foreground">
          {/* Sem `days`, as horas absorvem o dia; `length="long"` escreve o nome inteiro. */}A
          reserva do estoque vale por mais{" "}
          <Countdown to={pickupAt} layout="inline" units={["hours"]} length="long" />.
        </p>
      </div>
    </Card>
  );
}
