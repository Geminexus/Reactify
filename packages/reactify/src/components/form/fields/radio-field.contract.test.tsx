import { describeFieldContract } from "../../../test/field-contract";
import { radioFieldParts } from "../field-types";
import { RadioField } from "./radio-field";

describeFieldContract({
  name: "RadioField",
  slot: "radio-field",
  // O botão de cada opção é o `RadioGroupItem` do primitivo.
  subpieceSlots: ["radio-group"],
  parts: radioFieldParts,
  render: (probe) => (
    <RadioField
      {...probe}
      label="Entrega"
      defaultValue="normal"
      error="Escolha a entrega"
      options={[
        { value: "normal", label: "Normal", description: "Até 5 dias úteis" },
        { value: "agendada", label: "Agendada", disabled: "Só em dias úteis" },
      ]}
    />
  ),
  extra: [() => <RadioField label="Canal" inline disabled options={["Loja", "Balcão"]} />],
});
