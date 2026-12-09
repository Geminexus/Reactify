import { describeFieldContract } from "../../../test/field-contract";
import { autocompleteFieldParts } from "../field-types";
import { AutocompleteField } from "./autocomplete-field";

const products = [
  { value: 1, label: "Caneca", description: "SKU CAN-01" },
  { value: 2, label: "Luminária", disabled: "Sem estoque" },
  { value: 3, label: "Prato" },
];

describeFieldContract({
  name: "AutocompleteField",
  slot: "autocomplete-field",
  parts: autocompleteFieldParts,
  render: (probe) => (
    <AutocompleteField
      className={probe.className}
      label="Produtos"
      multiple
      maxChips={1}
      defaultValue={[1, 3]}
      options={products}
      clearable
    />
  ),
  extra: [() => <AutocompleteField label="Produto" defaultValue={1} options={products} loading />],
});
