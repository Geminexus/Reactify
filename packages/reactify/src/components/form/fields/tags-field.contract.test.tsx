import { describeFieldContract } from "../../../test/field-contract";
import { tagsFieldParts, tagsFieldStates } from "../field-types";
import { TagsField } from "./tags-field";

describeFieldContract({
  name: "TagsField",
  slot: "tags-field",
  // Cada etiqueta é o `Chip` do kit.
  subpieceSlots: ["chip"],
  parts: tagsFieldParts,
  states: tagsFieldStates,
  // A lista das sugestões dentro do painel (a parte visível é cada sugestão, `option`).
  internalSlots: ["tags-field-list"],
  render: (probe) => (
    <TagsField
      {...probe}
      label="Etiquetas"
      defaultValue={["Frágil", "Urgente"]}
      suggestions={["Frágil", "Urgente", "Presente"]}
      clearable
      hint="Até cinco"
    />
  ),
  extra: [() => <TagsField label="Etiquetas" defaultValue={["Frágil"]} readonly />],
});
