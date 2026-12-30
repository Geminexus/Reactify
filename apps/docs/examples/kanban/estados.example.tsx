import { ButtonToggle, Kanban } from "@geminexus/reactify";
import { useState } from "react";

import { etapas, pedidos } from "./pedidos";

type Estado = "carregando" | "vazio" | "leitura";

export default function Estados() {
  const [estado, setEstado] = useState<Estado>("carregando");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Estado do quadro"
        density="compact"
        mandatory
        className="self-start"
        value={[estado]}
        onValueChange={([proximo]) => proximo && setEstado(proximo as Estado)}
        items={[
          { value: "carregando", label: "Carregando" },
          { value: "vazio", label: "Vazio" },
          { value: "leitura", label: "Somente leitura" },
        ]}
      />
      <Kanban
        label="Pedidos por etapa"
        columns={etapas}
        // `loading` sem itens desenha o esqueleto com os títulos das colunas.
        loading={estado === "carregando"}
        // Sem `empty`, as colunas aparecem vazias; com ele, o recado toma o lugar delas.
        empty={estado === "vazio" ? "Nenhum pedido hoje. Os novos aparecem aqui." : undefined}
        // `readonly`: os cartões ficam no lugar (sem arrasto nem pegar pelo teclado).
        readonly={estado === "leitura"}
        items={estado === "leitura" ? pedidos : []}
      />
    </div>
  );
}
