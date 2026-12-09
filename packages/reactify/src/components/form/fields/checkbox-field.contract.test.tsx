import { describeFieldContract } from "../../../test/field-contract";
import { checkboxFieldParts } from "../field-types";
import { CheckboxField } from "./checkbox-field";

describeFieldContract({
  name: "CheckboxField",
  slot: "checkbox-field",
  parts: checkboxFieldParts,
  render: (probe) => (
    <CheckboxField
      className={probe.className}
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
