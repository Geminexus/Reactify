import { SelectField, toast } from "@geminexus/reactify";

import { orderStatuses } from "./pedidos";

export default function OrderStatus() {
  return (
    <SelectField
      className="w-full max-w-xs"
      label="Status do pedido"
      options={orderStatuses}
      defaultValue="picking"
      hint="O cliente recebe um aviso a cada troca."
      onChange={(status) => {
        const label = orderStatuses.find((option) => option.value === status)?.label;
        toast.success(`Pedido marcado como “${label}”`);
      }}
    />
  );
}
