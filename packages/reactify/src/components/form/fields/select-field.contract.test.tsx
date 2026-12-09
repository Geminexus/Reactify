import { describeFieldContract } from "../../../test/field-contract";
import { selectFieldParts } from "../field-types";
import { SelectField } from "./select-field";

describeFieldContract({
  name: "SelectField",
  slot: "select-field",
  parts: selectFieldParts,
  render: (probe) => (
    <SelectField
      className={probe.className}
      label="Produto"
      defaultValue={1}
      options={[
        { value: 1, label: "Caneca", description: "SKU CAN-01", group: "Cozinha" },
        { value: 2, label: "Luminária", disabled: "Sem estoque" },
      ]}
      clearable
    />
  ),
  extra: [
    () => <SelectField label="Etiquetas" multiple defaultValue={["a"]} options={["a", "b", "c"]} />,
  ],
});
