import { CascadeField, toast } from "@geminexus/reactify";

import { catalog } from "./categorias";

export default function ProductCategory() {
  return (
    <CascadeField
      className="w-full max-w-sm"
      label="Categoria do produto"
      options={catalog}
      defaultValue={["bebidas", "cafes", "moido"]}
      hint="Define a prateleira do produto na loja."
      clearable
      onChange={(path) => {
        if (path) toast.success(`Categoria: ${path.join(" > ")}`);
      }}
    />
  );
}
