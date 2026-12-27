import { Avatar, Badge, Button, Stack } from "@geminexus/reactify";
import { BellIcon } from "lucide-react";

export default function Dots() {
  return (
    <Stack direction="horizontal" wrap gap="xl" align="center">
      <Badge dot offset={10} label="Há notificações novas">
        <Button size="icon" variant="text" color="neutral" aria-label="Notificações">
          <BellIcon aria-hidden />
        </Button>
      </Badge>
      <Badge dot pulse color="danger" label="Pedido urgente na fila">
        <Button variant="outlined" color="neutral">
          Fila de pedidos
        </Button>
      </Badge>
      {/* #region presenca */}
      <Badge dot color="success" size="lg" placement="bottom-end" overlap="circular" label="Online">
        <Avatar name="Maria da Silva" size="lg" />
      </Badge>
      {/* #endregion */}
      <Badge
        dot
        color="neutral"
        size="lg"
        placement="bottom-end"
        overlap="circular"
        label="Offline"
      >
        <Avatar name="João Pereira" size="lg" />
      </Badge>
    </Stack>
  );
}
