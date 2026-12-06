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

// O erro vem de quem valida (o schema, o servidor): o campo só o mostra.
export default function OrderWithErrors() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField label="Cliente" options={customers} required error="Escolha o cliente." />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="delivered"
        error="O pedido ainda não saiu do depósito."
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        required
        error="Escolha a forma de entrega."
      />
      <CheckboxField
        label="Li e aceito as condições de troca"
        required
        error="Aceite as condições para finalizar."
      />
      <SwitchField
        label="Avisar o cliente a cada mudança de status"
        defaultValue
        error="O WhatsApp do cliente não está confirmado."
      />
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        defaultValue={25}
        formatValue={(value) => `${value}%`}
        error="Acima de 20%, peça a aprovação do gerente."
      />
    </div>
  );
}
