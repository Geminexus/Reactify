import { SearchField, TreeView } from "@geminexus/reactify";
import { useState } from "react";

import { categories } from "./categorias";

export default function CategorySearch() {
  const [query, setQuery] = useState("ca");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchField
        label="Buscar categoria"
        labelPlacement="hidden"
        placeholder="Buscar categoria"
        value={query}
        onChange={(value) => setQuery(value ?? "")}
      />
      {/* Ficam os nós que casam e os ancestrais deles, já abertos, com o
          trecho em destaque. O campo é do app. */}
      <TreeView label="Categorias de produto" items={categories} query={query} />
    </div>
  );
}
