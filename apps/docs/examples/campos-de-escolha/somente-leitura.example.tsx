import {
  AutocompleteField,
  CheckboxField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
} from "@geminexus/reactify";

import { customers } from "./clientes";
import { deliveryOptions, orderStatuses } from "./pedidos";

// O pedido já faturado: os valores ficam à vista e focáveis, sem edição.
export default function InvoicedOrder() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField
        label="Cliente"
        options={customers}
        defaultValue="c-104"
        readonly
        hint="Definido na abertura do pedido."
      />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="shipped"
        readonly
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        defaultValue="express"
        readonly
      />
      <CheckboxField label="Enviar a nota fiscal por e-mail" defaultValue readonly />
      <SwitchField label="Avisar o cliente a cada mudança de status" defaultValue readonly />
      <SliderField
        label="Desconto aplicado"
        min={0}
        max={30}
        defaultValue={8}
        formatValue={(value) => `${value}%`}
        readonly
      />
    </div>
  );
}
