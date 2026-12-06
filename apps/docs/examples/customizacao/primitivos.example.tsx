import { Card } from "@geminexus/reactify";
import {
  Checkbox,
  Label,
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@geminexus/reactify/primitives";
import { useState } from "react";

// O kit não tem a lista de conferência da separação: ela sai dos primitivos,
// que seguem o tema e os tokens, mas não leem os padrões nem o vocabulário.
const items = [
  { id: "farinha", name: "Farinha de trigo tipo 1, 25 kg", place: "Corredor 3 · prateleira B" },
  {
    id: "fermento",
    name: "Fermento biológico seco, caixa com 12",
    place: "Corredor 1 · câmara fria",
  },
  { id: "acucar", name: "Açúcar refinado, fardo com 10 kg", place: "Corredor 3 · prateleira D" },
  { id: "embalagem", name: "Saco kraft para pão, pacote com 500", place: "Corredor 6 · gaveta 2" },
];

export default function PickingChecklist() {
  const [picked, setPicked] = useState<string[]>(["farinha"]);
  const toggle = (id: string, checked: boolean) =>
    setPicked((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));
  return (
    <Card
      title="Separação do pedido #4820"
      subtitle="Padaria Trigo Fino · Sorocaba"
      className="w-full"
    >
      <div className="flex flex-col gap-4">
        <Progress value={(picked.length / items.length) * 100}>
          <ProgressLabel>Itens separados</ProgressLabel>
          <ProgressValue>{() => `${picked.length} de ${items.length}`}</ProgressValue>
        </Progress>
        <ul className="flex flex-col divide-y divide-border">
          {items.map((item) => (
            <li key={item.id}>
              <Label className="flex items-start gap-3 py-3">
                <Checkbox
                  checked={picked.includes(item.id)}
                  onCheckedChange={(checked) => toggle(item.id, checked)}
                  className="mt-0.5"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="text-body">{item.name}</span>
                  <span className="text-meta font-normal text-muted-foreground">{item.place}</span>
                </span>
              </Label>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
