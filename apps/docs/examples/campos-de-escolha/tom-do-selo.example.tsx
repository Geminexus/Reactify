import { useState } from "react";
import { Chip, ColorField } from "@geminexus/reactify";

// Os tons do kit, pelo nome: o valor do campo é o próprio nome do tom.
const tones = [
  { value: "primary", label: "Marca" },
  { value: "info", label: "Informação" },
  { value: "success", label: "Sucesso" },
  { value: "warning", label: "Atenção" },
  { value: "danger", label: "Perigo" },
  { value: "neutral", label: "Neutro" },
] as const;

type Tone = (typeof tones)[number]["value"];

export default function StampTone() {
  const [tone, setTone] = useState<Tone>("success");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ColorField
        label="Tom do selo"
        // Só a paleta: o painel não traz a área livre, e o valor é sempre
        // uma das cores dela, como foi escrita.
        swatchesOnly
        swatches={tones}
        value={tone}
        onChange={(value) => setTone((value as Tone | undefined) ?? "neutral")}
        hint="A cor acompanha o tema do app."
      />
      <div>
        <Chip variant="tonal" color={tone}>
          Pedido conferido
        </Chip>
      </div>
    </div>
  );
}
