import { SelectField } from "@geminexus/reactify";

import { products } from "./pedidos";

export default function KitProducts() {
  return (
    <SelectField
      className="w-full max-w-sm"
      label="Produtos do kit"
      multiple
      clearable
      options={products}
      defaultValue={["cafe-500", "acucar-1k", "detergente"]}
      hint="Sabão em pó está sem estoque."
    />
  );
}
