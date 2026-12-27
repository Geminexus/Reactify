import { useState } from "react";
import { ColorField } from "@geminexus/reactify";

export default function HighlightColor() {
  const [color, setColor] = useState<string | undefined>("rgb(245 158 11 / 0.35)");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ColorField
        label="Cor do destaque"
        // Com `alpha`, o painel ganha o trilho de opacidade; `format` muda a
        // notação do valor (a digitação aceita as três).
        alpha
        format="rgb"
        value={color}
        onChange={setColor}
        hint="O marca-texto sobre o trecho encontrado na busca."
      />
      <p className="m-0 text-body text-foreground">
        Pedido 4F2A9C:{" "}
        <mark
          className="rounded-sm bg-transparent px-1 text-foreground"
          style={{ backgroundColor: color }}
        >
          café torrado e moído
        </mark>
        , 12 pacotes.
      </p>
    </div>
  );
}
