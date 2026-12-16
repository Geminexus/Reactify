import { useState } from "react";
import { Button, SearchField, type SearchItem } from "@geminexus/reactify";

import { searchCatalog } from "./catalogo";

// Com o campo vazio, o painel abre no foco com as buscas recentes; o Tab
// leva ao "Limpar" do cabeçalho, que pede confirmação na mesma linha.
export default function RecentSearches() {
  const [text, setText] = useState("");
  const [recent, setRecent] = useState(["caneca térmica", "luminária", "vaso"]);
  const [confirming, setConfirming] = useState(false);
  const empty = text.trim() === "";
  // Vazio: as buscas recentes, num grupo; com texto, os nomes do catálogo.
  const items: (SearchItem | string)[] = empty
    ? recent.map((term) => ({ id: term, label: term, group: "Buscas recentes", removable: true }))
    : searchCatalog(text).map((hit) => hit.name);

  return (
    <SearchField
      className="w-full max-w-md"
      label="Buscar no catálogo"
      classNames={{ label: "sr-only" }}
      variant="underlined"
      openOnFocus
      value={text}
      onChange={(next) => setText(next ?? "")}
      items={items}
      onItemRemove={(item) =>
        typeof item !== "string" && setRecent((list) => list.filter((t) => t !== item.id))
      }
      onSubmit={(term) =>
        setRecent((list) => [term, ...list.filter((t) => t !== term)].slice(0, 5))
      }
      // #region cabecalho
      popupHeader={
        empty && recent.length > 0
          ? ({ focusInput }) =>
              confirming ? (
                <>
                  <span className="mr-auto text-muted-foreground">Apagar o histórico?</span>
                  <Button size="sm" variant="text" onClick={() => setConfirming(false)}>
                    Cancelar
                  </Button>
                  <Button
                    size="sm"
                    variant="text"
                    color="destructive"
                    onClick={() => {
                      setRecent([]);
                      setConfirming(false);
                      focusInput();
                    }}
                  >
                    Apagar
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  variant="text"
                  className="ml-auto"
                  onClick={() => setConfirming(true)}
                >
                  Limpar histórico
                </Button>
              )
          : undefined
      }
      // #endregion
    />
  );
}
