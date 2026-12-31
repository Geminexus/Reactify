import { useState } from "react";
import { SliderField, useFormat } from "@geminexus/reactify";

// As marcas são dadas em valor; a régua as põe no lugar da escala.
const priceMarks = [
  { value: 10, label: "R$ 10" },
  { value: 100, label: "R$ 100" },
  { value: 1000, label: "R$ 1 mil" },
  { value: 10000, label: "R$ 10 mil" },
];

const volumeMarks = [
  { value: 0, label: "Mudo" },
  { value: 50, label: "Médio" },
  { value: 100, label: "Máximo" },
];

export default function PriceAndVolume() {
  const { formatNumber } = useFormat();
  const [price, setPrice] = useState<number | undefined>(250);
  const [volume, setVolume] = useState<number | undefined>(60);
  return (
    <div className="flex w-full max-w-lg flex-wrap items-start gap-x-10 gap-y-6">
      <div className="flex min-w-64 flex-1 flex-col gap-3">
        {/* De R$ 10 a R$ 100 ocupa o mesmo trecho que de R$ 1 mil a R$ 10 mil. */}
        <SliderField
          label="Preço máximo"
          min={10}
          max={10000}
          step={10}
          scale="log"
          marks={priceMarks}
          value={price}
          onChange={setPrice}
          showValue="always"
          formatValue={(value) => `${formatNumber("currency", value)}`}
        />
        <p className="m-0 text-meta text-muted-foreground">
          O <code className="font-mono">onChange</code> recebeu{" "}
          <code className="font-mono tabular-nums">{price ?? "undefined"}</code>
        </p>
      </div>
      {/* A régua em pé ocupa só a largura do que desenha. */}
      <div className="w-36 shrink-0">
        <SliderField
          label="Volume do alerta"
          orientation="vertical"
          marks={volumeMarks}
          value={volume}
          onChange={setVolume}
          formatValue={(value) => `${value}%`}
        />
      </div>
    </div>
  );
}
