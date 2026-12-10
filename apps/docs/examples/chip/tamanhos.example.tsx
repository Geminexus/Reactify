import { Chip } from "@geminexus/reactify";
import { useState } from "react";

const regions = ["Sul", "Sudeste", "Centro-Oeste", "Nordeste", "Norte"];

export default function Sizes() {
  const [region, setRegion] = useState("Sudeste");

  return (
    <div className="flex flex-col items-start gap-4">
      {/* `lg` tem a altura do Button `lg`: serve ao chip tocado no celular. */}
      <div className="flex flex-wrap gap-2">
        {regions.map((name) => (
          <Chip
            key={name}
            size="lg"
            variant="outlined"
            color="primary"
            selected={name === region}
            onClick={() => setRegion(name)}
          >
            {name}
          </Chip>
        ))}
      </div>
      {/* Etiqueta pequena: o carimbo compacto, em caixa alta. */}
      <Chip variant="stamp" color="neutral" density="compact">
        Ao vivo
      </Chip>
      {/* Grande no celular e do tamanho de hoje de `md:` em diante. */}
      <Chip size={{ base: "lg", md: "md" }} href="/pedidos/1042">
        Pedido 1042
      </Chip>
    </div>
  );
}
