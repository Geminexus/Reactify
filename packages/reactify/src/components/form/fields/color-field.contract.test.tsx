import { describeFieldContract } from "../../../test/field-contract";
import { colorFieldParts, colorFieldStates } from "../field-types";
import { ColorField } from "./color-field";

describeFieldContract({
  name: "ColorField",
  slot: "color-field",
  parts: colorFieldParts,
  states: colorFieldStates,
  render: (probe) => (
    <ColorField
      {...probe}
      label="Cor da marca"
      defaultValue="#1D4ED8"
      alpha
      swatches={["#1D4ED8", { value: "#F59E0B", label: "Âmbar" }]}
      clearable
      hint="A cor dos botões e dos links"
      defaultOpen
    />
  ),
  extra: [
    () => (
      <ColorField label="Cor do selo" defaultValue="primary" swatches={["primary"]} swatchesOnly />
    ),
    () => <ColorField label="Cor de fundo" readonly />,
  ],
});
