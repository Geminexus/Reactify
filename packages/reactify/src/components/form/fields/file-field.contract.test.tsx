import { describeFieldContract } from "../../../test/field-contract";
import { fileFieldParts, fileFieldStates } from "../field-types";
import { FileField } from "./file-field";

const contract = { name: "contrato.pdf", url: "/arquivos/contrato.pdf", size: 120_000 };

describeFieldContract({
  name: "FileField",
  slot: "file-field",
  parts: fileFieldParts,
  states: fileFieldStates,
  render: (probe) => (
    <FileField
      className={probe.className}
      label="Anexos"
      multiple
      readonly
      loading
      defaultValue={[contract]}
    />
  ),
  extra: [() => <FileField label="Anexo" layout="input" defaultValue={[contract]} disabled />],
});
