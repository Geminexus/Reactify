import { useState } from "react";
import { Highlight, TextField } from "@geminexus/reactify";

import { catalog } from "./catalogo";

// O termo em destaque fora do campo de busca: sem caixa nem acento ("cafe"
// marca "Café"), com o texto inteiro para o leitor de tela.
export default function HighlightedList() {
  const [query, setQuery] = useState("ca");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TextField label="Filtrar" value={query} onChange={(next) => setQuery(next ?? "")} />
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-body">
        {catalog.map((hit) => (
          <li key={hit.id}>
            <Highlight text={hit.name} query={query} />
          </li>
        ))}
      </ul>
    </div>
  );
}
