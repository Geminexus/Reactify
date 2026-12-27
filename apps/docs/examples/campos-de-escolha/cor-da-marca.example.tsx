import { useState } from "react";
import { ColorField } from "@geminexus/reactify";

// A paleta sugerida: cada cor com o nome que o leitor de tela diz.
const brandColors = [
  { value: "#1D4ED8", label: "Azul" },
  { value: "#0F766E", label: "Verde-petróleo" },
  { value: "#16A34A", label: "Verde" },
  { value: "#F59E0B", label: "Âmbar" },
  { value: "#EA580C", label: "Laranja" },
  { value: "#DC2626", label: "Vermelho" },
  { value: "#9333EA", label: "Roxo" },
  { value: "#334155", label: "Grafite" },
];

export default function BrandColor() {
  // O `onChange` recebe o texto da cor (`"#1D4ED8"`) e `undefined` ao limpar.
  const [color, setColor] = useState<string | undefined>("#1D4ED8");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ColorField
        label="Cor da marca"
        value={color}
        onChange={setColor}
        swatches={brandColors}
        clearable
        hint="Digite em hex, rgb() ou hsl(), ou escolha no painel."
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono tabular-nums">{color ?? "undefined"}</code>
      </p>
    </div>
  );
}
