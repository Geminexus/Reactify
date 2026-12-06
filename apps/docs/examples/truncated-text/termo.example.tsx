import { TextField, TruncatedText, TruncatedTextGroup } from "@geminexus/reactify";
import { useState } from "react";

const products = [
  "Caneca de cerâmica 350 ml",
  "Jogo com 6 canecas esmaltadas e suporte de madeira para a cozinha",
  "Kit presente: caneca, coador de pano e café especial moído na hora",
  "Luminária de mesa articulada com cúpula giratória",
];

// Destaca cada ocorrência do termo, sem diferenciar maiúsculas.
function highlight(text: string, term: string) {
  if (!term) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.split(new RegExp(`(${escaped})`, "i")).map((part, index) =>
    index % 2 === 1 ? (
      <mark key={index} className="rounded-xs bg-primary/15 text-foreground dark:bg-primary/35">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export default function ProductSearch() {
  const [term, setTerm] = useState("caneca");
  const found = products.filter((name) => name.toLowerCase().includes(term.toLowerCase()));
  return (
    <div className="flex w-72 flex-col gap-3">
      <TextField label="Buscar produto" value={term} onChange={(value) => setTerm(value ?? "")} />
      <TruncatedTextGroup>
        <ul aria-label="Produtos encontrados" className="flex flex-col gap-2 text-ui">
          {found.map((name) => (
            <li key={name}>
              <TruncatedText text={name}>{highlight(name, term)}</TruncatedText>
            </li>
          ))}
          {found.length === 0 && (
            <li className="text-meta text-muted-foreground">Nenhum produto com esse nome.</li>
          )}
        </ul>
      </TruncatedTextGroup>
    </div>
  );
}
