import { Sparkline, Stack } from "@geminexus/reactify";

import { ordersPerDay, returnsPerDay } from "./series";

export default function ColorAndLastPoint() {
  return (
    <Stack gap="lg" className="w-full max-w-xs">
      {/* A alta de pedidos é boa: verde, com o disco no valor de hoje. */}
      <Sparkline
        data={ordersPerDay}
        type="area"
        color="success"
        showLast
        height={48}
        label="Pedidos por dia"
      />
      <Sparkline data={returnsPerDay} color="warning" showLast label="Devoluções por dia" />
    </Stack>
  );
}
