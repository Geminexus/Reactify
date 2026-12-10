import { useEffect, useState } from "react";
import { Avatar, SearchField } from "@geminexus/reactify";
import { Package } from "lucide-react";

import { searchCatalog, type CatalogHit } from "./catalogo";

// As sugestões vêm da "API" 600 ms depois da pausa na digitação; Enter busca o
// texto, e cada sugestão leva à página do produto ou da marca.
export default function CatalogSearch() {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<CatalogHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState<string>();

  useEffect(() => {
    if (query === "") {
      setHits([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      setHits(searchCatalog(query));
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {/* #region sugestoes */}
      <SearchField
        label="Buscar no catálogo"
        placeholder="Produto ou marca"
        onQueryChange={setQuery}
        loading={loading}
        items={hits}
        render={(hit) => ({
          id: hit.id,
          label: hit.name,
          description:
            hit.kind === "brand"
              ? hit.detail
              : `${hit.detail} · ${hit.stock ? `${hit.stock} em estoque` : "sem estoque"}`,
          media:
            hit.kind === "brand" ? (
              <Avatar name={hit.name} size="sm" alt="" />
            ) : (
              <Package aria-hidden />
            ),
          href: hit.kind === "brand" ? `#marcas/${hit.id}` : `#produtos/${hit.id}`,
          group: hit.kind === "brand" ? "Marcas" : "Produtos",
        })}
        onSubmit={setSearched}
      />
      {/* #endregion */}
      <p className="m-0 text-meta text-muted-foreground">
        {searched
          ? `Buscou “${searched}”.`
          : "Digite “ca” e aperte Enter, ou escolha uma sugestão."}
      </p>
    </div>
  );
}
