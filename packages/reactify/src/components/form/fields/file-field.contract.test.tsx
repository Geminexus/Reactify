import { describeFieldContract } from "../../../test/field-contract";
import { fileFieldParts, fileFieldStates } from "../field-types";
import { FileField } from "./file-field";

const contract = { name: "contrato.pdf", url: "/arquivos/contrato.pdf", size: 120_000 };

describeFieldContract({
  name: "FileField",
  slot: "file-field",
  // O seletor e o remover de cada arquivo são o `Button`, com guarda própria.
  subpieceSlots: ["button"],
  parts: fileFieldParts,
  states: fileFieldStates,
  render: (probe) => (
    <FileField {...probe} label="Anexos" multiple readonly loading defaultValue={[contract]} />
  ),
  extra: [() => <FileField label="Anexo" layout="input" defaultValue={[contract]} disabled />],
});
