import { Sparkline, Stack } from "@geminexus/reactify";

import { ordersPerDay } from "./series";

export default function Shapes() {
  return (
    <Stack gap="lg" className="w-full max-w-xs">
      <Sparkline data={ordersPerDay} label="Pedidos por dia, em linha" />
      <Sparkline data={ordersPerDay} type="area" label="Pedidos por dia, em área" />
      <Sparkline data={ordersPerDay} type="bar" label="Pedidos por dia, em barras" />
    </Stack>
  );
}
