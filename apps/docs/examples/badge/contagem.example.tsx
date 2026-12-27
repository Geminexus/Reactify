import { Badge, Button, Stack } from "@geminexus/reactify";
import { MinusIcon, PackageIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

export default function PendingOrders() {
  const [pending, setPending] = useState(98);
  return (
    <Stack gap="lg" align="center">
      <Stack direction="horizontal" wrap gap="xl" align="center">
        <Badge content={pending} label={{ one: "# pedido pendente", other: "# pedidos pendentes" }}>
          <Button size="icon" variant="tonal" color="neutral" aria-label="Pedidos">
            <PackageIcon aria-hidden />
          </Button>
        </Badge>
        {/* `showZero` mantém o selo quando a contagem zera. */}
        <Badge content={pending} max={999} showZero color="neutral">
          <Button size="icon" variant="tonal" color="neutral" aria-label="Pedidos, sem teto de 99">
            <PackageIcon aria-hidden />
          </Button>
        </Badge>
      </Stack>
      <Stack direction="horizontal" wrap gap="sm">
        <Button
          variant="outlined"
          color="neutral"
          prependIcon={<MinusIcon aria-hidden />}
          onClick={() => setPending((current) => Math.max(0, current - 1))}
        >
          Atender um
        </Button>
        <Button
          variant="outlined"
          color="neutral"
          prependIcon={<PlusIcon aria-hidden />}
          onClick={() => setPending((current) => current + 1)}
        >
          Receber um
        </Button>
        <Button variant="text" color="neutral" onClick={() => setPending(0)}>
          Zerar
        </Button>
      </Stack>
    </Stack>
  );
}
