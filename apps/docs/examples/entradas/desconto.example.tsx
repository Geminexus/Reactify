import { Slider } from "@geminexus/reactify/primitives";

export default function DescontoDoPedido() {
  return (
    <Slider
      aria-label="Desconto do pedido, em %"
      defaultValue={[10]}
      max={30}
      showValue="always"
      className="w-full max-w-xs"
    />
  );
}
