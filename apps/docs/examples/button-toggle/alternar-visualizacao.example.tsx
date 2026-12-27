import { ButtonToggle, List, Stack, useSingleValue } from "@geminexus/reactify";
import { LayoutGridIcon, ListIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

import { entregas } from "./entregas";

const visualizacoes = [
  { value: "lista", label: "Ver em lista", icon: <ListIcon aria-hidden /> },
  { value: "cartoes", label: "Ver em cartões", icon: <LayoutGridIcon aria-hidden /> },
];

export default function EntregasDoDia() {
  // Um valor só no estado; o `useSingleValue` faz a ponte com a lista do grupo.
  const [visualizacao, setVisualizacao] = useState("lista");
  const selecao = useSingleValue(visualizacao, (valor) => setVisualizacao(valor ?? "lista"));
  const emCartoes = visualizacao === "cartoes";
  return (
    <Stack gap="sm" className="w-full">
      <Stack direction="horizontal" justify="between" align="center" wrap={false}>
        <p className="m-0 font-semibold">Entregas de hoje</p>
        <ButtonToggle
          label="Visualização das entregas"
          items={visualizacoes}
          {...selecao}
          mandatory
          iconOnly
        />
      </Stack>
      {/* Em cartões, a grade passa a duas colunas quando a lista tem 640px. */}
      <List
        label="Entregas de hoje"
        layout={emCartoes ? "grid" : "media"}
        columns={emCartoes ? { base: 1, sm: 2 } : undefined}
        divider="line"
        items={entregas}
        render={(entrega) => ({
          id: entrega.codigo,
          title: entrega.cliente,
          description: `${entrega.bairro} · ${entrega.janela}`,
          media: <TruckIcon aria-hidden />,
          details: <span className="tabular-nums">{entrega.volumes} volumes</span>,
        })}
      />
    </Stack>
  );
}
