import { ButtonToggle } from "@geminexus/reactify";
import { LayoutGridIcon, ListIcon } from "lucide-react";
import { useState } from "react";

import { entregas } from "./entregas";

const visualizacoes = [
  { value: "lista", label: "Ver em lista", icon: <ListIcon aria-hidden /> },
  { value: "cartoes", label: "Ver em cartões", icon: <LayoutGridIcon aria-hidden /> },
];

export default function EntregasDoDia() {
  const [visualizacao, setVisualizacao] = useState(["lista"]);
  const emCartoes = visualizacao[0] === "cartoes";
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="m-0 font-semibold">Entregas de hoje</p>
        <ButtonToggle
          label="Visualização das entregas"
          items={visualizacoes}
          value={visualizacao}
          onValueChange={setVisualizacao}
          mandatory
          iconOnly
        />
      </div>
      <ul
        className={
          emCartoes
            ? "m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2"
            : "m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0"
        }
      >
        {entregas.map((entrega) => (
          <li
            key={entrega.codigo}
            className={
              emCartoes
                ? "flex flex-col gap-1 rounded-lg border border-border bg-card p-4"
                : "flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-2.5"
            }
          >
            <span className="font-semibold">{entrega.cliente}</span>
            <span className="text-meta text-muted-foreground tabular-nums">
              {entrega.bairro} · {entrega.janela} · {entrega.volumes} volumes
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
