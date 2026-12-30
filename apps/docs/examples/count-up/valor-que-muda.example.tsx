import { Button, Card, CountUp } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

export default function ValorQueMuda() {
  const [orders, setOrders] = useState(1284);
  return (
    <Card
      title="Pedidos de hoje"
      className="w-full max-w-sm"
      actions={
        <Button
          variant="tonal"
          prependIcon={<PlusIcon aria-hidden />}
          onClick={() => setOrders((current) => current + 17)}
        >
          Chegaram 17
        </Button>
      }
    >
      {/* A cada mudança, conta de onde estava até o novo valor. */}
      <p className="m-0 text-display font-semibold text-foreground">
        <CountUp value={orders} from={orders} />
      </p>
    </Card>
  );
}
