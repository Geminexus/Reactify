import { ButtonToggle, Table, useSingleValue } from "@geminexus/reactify";
import { useState } from "react";

import { itens } from "./pedido";

type Estilo = "fios" | "listras" | "compacta";

export default function EstiloDaTabela() {
  const [estilo, setEstilo] = useState<Estilo>("fios");
  const selecao = useSingleValue(estilo, (next) => next && setEstilo(next as Estilo));
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <ButtonToggle
        label="Estilo da tabela"
        {...selecao}
        mandatory
        items={[
          { value: "fios", label: "Fios" },
          { value: "listras", label: "Listras" },
          { value: "compacta", label: "Compacta" },
        ]}
      />
      <Table
        label="Itens do pedido 1042"
        items={itens}
        striped={estilo === "listras"}
        dividers={estilo !== "listras"}
        density={estilo === "compacta" ? "compact" : "default"}
        columns={[
          { id: "codigo", header: "Código", width: "28", nowrap: true },
          { id: "produto", header: "Produto" },
          { id: "quantidade", header: "Qtd", format: "integer" },
        ]}
      />
    </div>
  );
}
