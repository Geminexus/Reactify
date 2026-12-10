import { describeFieldContract } from "../../../test/field-contract";
import { checkboxFieldParts } from "../field-types";
import { CheckboxField } from "./checkbox-field";

describeFieldContract({
  name: "CheckboxField",
  slot: "checkbox-field",
  // A caixa de cada opção é o `Checkbox` do primitivo.
  subpieceSlots: ["checkbox"],
  parts: checkboxFieldParts,
  render: (probe) => (
    <CheckboxField
      {...probe}
      label="Avisos por"
      defaultValue={["email"]}
      error="Escolha um canal"
      options={[
        { value: "email", label: "E-mail", description: "No endereço do cadastro" },
        { value: "push", label: "Push", disabled: "Instale o app" },
      ]}
    />
  ),
  extra: [() => <CheckboxField label="Com nota fiscal" defaultValue disabled hint="Obrigatório" />],
});
