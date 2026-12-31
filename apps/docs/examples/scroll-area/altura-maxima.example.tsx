import { Button, ScrollArea } from "@geminexus/reactify";
import { useState } from "react";

const produtos = [
  "Café torrado e moído 500 g",
  "Leite integral 1 l",
  "Arroz tipo 1, 5 kg",
  "Feijão carioca 1 kg",
  "Açúcar cristal 1 kg",
  "Óleo de soja 900 ml",
  "Farinha de trigo 1 kg",
  "Macarrão espaguete 500 g",
  "Molho de tomate 340 g",
  "Sal refinado 1 kg",
];

export default function ItensQueCrescem() {
  const [quantos, setQuantos] = useState(3);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {/* `maxHeight`: a lista cresce com os itens e só rola depois do teto. */}
      <ScrollArea
        maxHeight="48"
        label="Itens do pedido"
        className="rounded-lg border border-border"
      >
        <ul className="m-0 flex list-none flex-col p-0">
          {produtos.slice(0, quantos).map((produto) => (
            <li key={produto} className="border-b border-border px-4 py-3 text-ui last:border-b-0">
              {produto}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <Button
        variant="outlined"
        color="neutral"
        disabled={quantos >= produtos.length ? "Todos os itens já estão na lista" : false}
        onClick={() => setQuantos((atual) => Math.min(produtos.length, atual + 3))}
      >
        Acrescentar 3 itens
      </Button>
    </div>
  );
}
