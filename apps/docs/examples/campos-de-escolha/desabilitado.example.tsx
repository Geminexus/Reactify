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

// Cada campo desabilitado diz o motivo na ajuda, que segue legível.
export default function BlockedOrder() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField
        label="Cliente"
        options={customers}
        defaultValue="c-118"
        disabled
        hint="Pedido com nota emitida: o cliente não muda."
      />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="new"
        disabled
        hint="Libera depois da aprovação do pagamento."
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        defaultValue="pickup"
        disabled
        hint="A loja de retirada está fechada hoje."
      />
      <CheckboxField
        label="Enviar a nota fiscal por e-mail"
        disabled
        hint="O cliente não tem e-mail cadastrado."
      />
      <SwitchField
        label="Avisar o cliente a cada mudança de status"
        disabled
        hint="O cliente pediu para não receber avisos."
      />
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        defaultValue={0}
        formatValue={(value) => `${value}%`}
        disabled
        hint="Produtos em promoção não aceitam desconto."
      />
    </div>
  );
}
