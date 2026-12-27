import { Badge, Button, Stack } from "@geminexus/reactify";
import { BellIcon, InboxIcon, ShoppingCartIcon } from "lucide-react";

export default function AppBarActions() {
  return (
    <Stack direction="horizontal" wrap gap="md" align="center">
      {/* #region sino */}
      <Badge
        content={3}
        offset={6}
        label={{ one: "# notificação nova", other: "# notificações novas" }}
      >
        <Button size="icon" variant="text" color="neutral" aria-label="Notificações">
          <BellIcon aria-hidden />
        </Button>
      </Badge>
      {/* #endregion */}
      <Badge
        content={128}
        offset={6}
        label={{ one: "# mensagem não lida", other: "# mensagens não lidas" }}
      >
        <Button size="icon" variant="text" color="neutral" aria-label="Caixa de entrada">
          <InboxIcon aria-hidden />
        </Button>
      </Badge>
      <Badge
        content={2}
        color="neutral"
        label={{ one: "# item no carrinho", other: "# itens no carrinho" }}
      >
        <Button variant="outlined" color="neutral" prependIcon={<ShoppingCartIcon aria-hidden />}>
          Carrinho
        </Button>
      </Badge>
    </Stack>
  );
}
