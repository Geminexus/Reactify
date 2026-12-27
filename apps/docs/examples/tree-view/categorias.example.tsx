import { TreeView } from "@geminexus/reactify";

import { categories } from "./categorias";

export default function ProductCategories() {
  return (
    <div className="w-full max-w-sm">
      {/* O `meta` de cada item é a contagem no fim da linha; o `disabled` em
          texto diz o porquê abaixo do nome. */}
      <TreeView label="Categorias de produto" items={categories} defaultExpanded={["bebidas"]} />
    </div>
  );
}
