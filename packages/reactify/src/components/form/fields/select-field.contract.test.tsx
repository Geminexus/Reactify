import { describeFieldContract } from "../../../test/field-contract";
import { selectFieldParts, selectFieldStates } from "../field-types";
import { SelectField } from "./select-field";

describeFieldContract({
  name: "SelectField",
  slot: "select-field",
  // Cada opção é o `ListItem`, com guarda própria.
  subpieceSlots: ["list-item"],
  parts: selectFieldParts,
  states: selectFieldStates,
  // Marca do primitivo da lista (`data-align-trigger`: a lista alinhada à escolha).
  internalAttrs: ["data-align-trigger"],
  render: (probe) => (
    <SelectField
      {...probe}
      label="Produto"
      defaultValue={1}
      options={[
        { value: 1, label: "Caneca", description: "SKU CAN-01", group: "Cozinha", icon: <span /> },
        { value: 2, label: "Luminária", disabled: "Sem estoque" },
      ]}
      clearable
      defaultOpen
    />
  ),
  extra: [
    () => <SelectField label="Etiquetas" multiple defaultValue={["a"]} options={["a", "b", "c"]} />,
  ],
});
