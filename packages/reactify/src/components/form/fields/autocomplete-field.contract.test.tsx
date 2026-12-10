import { describeFieldContract } from "../../../test/field-contract";
import { autocompleteFieldParts, autocompleteFieldStates } from "../field-types";
import { AutocompleteField } from "./autocomplete-field";

const products = [
  { value: 1, label: "Caneca", description: "SKU CAN-01" },
  { value: 2, label: "Luminária", disabled: "Sem estoque" },
  { value: 3, label: "Prato" },
];

describeFieldContract({
  name: "AutocompleteField",
  slot: "autocomplete-field",
  // Cada opção é o `ListItem`, com guarda própria.
  subpieceSlots: ["list-item"],
  parts: autocompleteFieldParts,
  states: autocompleteFieldStates,
  // Marca do primitivo da lista (`data-chips`: a lista ancorada nos chips).
  // A lista de opções (o `ComboboxList` do primitivo, com o prefixo da peça):
  // a caixa visível é a parte `popup`.
  internalSlots: ["autocomplete-field-list"],
  internalAttrs: ["data-chips"],
  render: (probe) => (
    <AutocompleteField
      {...probe}
      label="Produtos"
      multiple
      maxChips={1}
      defaultValue={[1, 3]}
      options={products}
      clearable
      defaultOpen
      popupHeader="Produtos recentes"
      popupFooter={({ close }) => (
        <button type="button" onClick={close}>
          Fechar
        </button>
      )}
    />
  ),
  extra: [() => <AutocompleteField label="Produto" defaultValue={1} options={products} loading />],
});
