import type { ReactNode } from "react";
import { SelectField, type FieldOption } from "@geminexus/reactify";
import { SprayCanIcon, WheatIcon } from "lucide-react";

import { products } from "./pedidos";

const groupIcons: Record<string, ReactNode> = {
  Mercearia: <WheatIcon aria-hidden className="size-3.5" />,
  Limpeza: <SprayCanIcon aria-hidden className="size-3.5" />,
};

// O cabeçalho do grupo em nó: o ícone à vista e o `textValue`, que junta as
// opções e é o nome do grupo para o leitor de tela.
const options: FieldOption[] = products.map((product) => {
  const name = typeof product.group === "string" ? product.group : "";
  return {
    ...product,
    group: {
      label: (
        <span className="inline-flex items-center gap-1.5">
          {groupIcons[name]}
          {name}
        </span>
      ),
      textValue: name,
    },
  };
});

export default function KitProducts() {
  return (
    <SelectField
      className="w-full max-w-sm"
      label="Produtos do kit"
      multiple
      clearable
      options={options}
      defaultValue={["cafe-500", "acucar-1k", "detergente"]}
      hint="Sabão em pó está sem estoque."
    />
  );
}
