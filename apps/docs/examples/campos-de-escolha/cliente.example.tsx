import { AutocompleteField } from "@geminexus/reactify";

import { customers } from "./clientes";

export default function CustomerPicker() {
  return (
    <AutocompleteField
      className="w-full max-w-sm"
      label="Cliente"
      name="customerId"
      options={customers}
      placeholder="Busque pelo nome"
    />
  );
}
