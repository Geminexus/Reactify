import {
  Button,
  ButtonToggle,
  Card,
  KitDefaults,
  NumberField,
  SelectField,
  TextField,
} from "@geminexus/reactify";
import { useState } from "react";

// #region defaults
// Fora do componente: o mesmo objeto a cada render.
const stockArea: KitDefaults = {
  // O vocabulário comum, para toda peça da área que o aceita.
  global: { density: "compact" },
  // A moldura de todos os campos: fundo tingido e marca nos obrigatórios.
  Field: { variant: "filled", requiredMark: "required" },
  Button: { variant: "tonal" },
};
// #endregion

const reasons = [
  { value: "count", label: "Contagem do inventário" },
  { value: "damage", label: "Avaria" },
  { value: "return", label: "Devolução de cliente" },
];

function AdjustmentForm() {
  return (
    <Card
      headingLevel={3}
      title="Ajuste de estoque"
      subtitle="Café torrado em grãos 1 kg · CAF-1KG"
    >
      <div className="flex flex-col gap-4">
        <NumberField label="Quantidade contada" defaultValue={18} min={0} suffix="un." required />
        <SelectField label="Motivo" options={reasons} defaultValue="count" required />
        <TextField label="Observação" placeholder="Ex.: caixa aberta no corredor 3" />
        <div className="flex flex-wrap justify-end gap-2">
          <Button>Cancelar</Button>
          <Button color="primary">Salvar ajuste</Button>
        </div>
      </div>
    </Card>
  );
}

export default function StockArea() {
  const [mode, setMode] = useState("area");
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ButtonToggle
        label="Padrões"
        mandatory
        value={[mode]}
        onValueChange={([next]) => next && setMode(next)}
        items={[
          { value: "area", label: "Padrões da área" },
          { value: "kit", label: "Padrões do kit" },
        ]}
      />
      {mode === "area" ? (
        <KitDefaults value={stockArea}>
          <AdjustmentForm />
        </KitDefaults>
      ) : (
        <AdjustmentForm />
      )}
    </div>
  );
}
