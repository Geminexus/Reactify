import { ButtonToggle, Stats, useSingleValue, type StatsProps } from "@geminexus/reactify";
import { useState } from "react";

import { numerosDaLoja } from "./numeros";

type Variant = NonNullable<StatsProps["variant"]>;

export default function Superficies() {
  const [variant, setVariant] = useState<Variant>("tonal");
  const selection = useSingleValue(variant, (next) => next && setVariant(next as Variant));
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Superfície da faixa"
        mandatory
        {...selection}
        items={[
          { value: "plain", label: "plain" },
          { value: "tonal", label: "tonal" },
          { value: "outlined", label: "outlined" },
        ]}
      />
      <Stats
        variant={variant}
        label="Números da plataforma"
        animate={false}
        items={numerosDaLoja}
      />
      {/* Encostado no começo, sem fio e com o número maior: três resultados de uma campanha. */}
      <Stats
        variant={variant}
        align="start"
        size="lg"
        dividers={false}
        label="Resultado da campanha"
        animate={false}
        items={numerosDaLoja.slice(0, 3)}
      />
    </div>
  );
}
