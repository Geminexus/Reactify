import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@geminexus/reactify/primitives";
import { KanbanIcon, LayoutGridIcon, ListIcon } from "lucide-react";

const visualizacoes = [
  { value: "lista", label: "Lista", icon: <ListIcon aria-hidden /> },
  { value: "grade", label: "Grade", icon: <LayoutGridIcon aria-hidden /> },
  { value: "quadro", label: "Quadro", icon: <KanbanIcon aria-hidden /> },
];

export default function VisualizacaoDasTarefas() {
  const [valor, setValor] = useState<string[]>(["lista"]);
  const atual = visualizacoes.find((item) => item.value === valor[0]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleGroup
        aria-label="Visualização das tarefas"
        value={valor}
        // Sem `multiple`, o grupo marca no máximo um item; clicar no marcado o
        // solta, e aqui a visualização atual fica.
        onValueChange={(proximo) => proximo.length > 0 && setValor(proximo)}
      >
        {visualizacoes.map((item) => (
          <ToggleGroupItem
            key={item.value}
            value={item.value}
            variant="outline"
            aria-label={item.label}
          >
            {item.icon}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <span className="text-sm text-muted-foreground">{atual?.label}</span>
    </div>
  );
}
