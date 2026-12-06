import { Button, Progress, ProgressLabel, ProgressValue } from "@geminexus/reactify/primitives";
import { useState } from "react";

const totalItems = 8;

export default function OrderPicking() {
  const [picked, setPicked] = useState(3);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Progress value={picked} max={totalItems}>
        <ProgressLabel>Separação do pedido #1042</ProgressLabel>
        <ProgressValue>{() => `${picked} de ${totalItems} itens`}</ProgressValue>
      </Progress>
      <div className="flex gap-2">
        <Button
          size="sm"
          disabled={picked === totalItems}
          onClick={() => setPicked((count) => Math.min(count + 1, totalItems))}
        >
          Separar mais um
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setPicked(0)}>
          Recomeçar
        </Button>
      </div>
    </div>
  );
}
