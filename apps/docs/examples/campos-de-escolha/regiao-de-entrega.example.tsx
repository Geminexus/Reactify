import { useState } from "react";
import { CascadeField, Text } from "@geminexus/reactify";

import { listRegions, states } from "./categorias";

// O alcance que cada tamanho de caminho descreve.
const reach = ["o estado inteiro", "a cidade inteira", "um bairro"];

export default function DeliveryRegion() {
  const [region, setRegion] = useState<(string | number)[] | undefined>();
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CascadeField
        label="Região de entrega"
        placeholder="Estado, cidade ou bairro"
        options={states}
        // Cada nível vem da API quando a pessoa entra nele.
        loadChildren={listRegions}
        // O estado inteiro ou a cidade inteira também valem como região.
        changeOnSelect
        separator=" › "
        clearable
        value={region}
        onChange={setRegion}
      />
      <Text size="meta" color="muted">
        {region ? `Atende ${reach[region.length - 1]}.` : "Sem região definida."}
      </Text>
    </div>
  );
}
