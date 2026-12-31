import { describeFieldContract } from "../../../test/field-contract";
import { yearFieldParts, yearFieldStates } from "../field-types";
import { YearField } from "./year-field";

describeFieldContract({
  name: "YearField",
  slot: "year-field",
  parts: yearFieldParts,
  states: yearFieldStates,
  // A grade dentro do painel (a parte visível é cada ano, `cell`).
  internalSlots: ["year-field-grid"],
  // Os botões do cabeçalho da grade (voltar e avançar) são o `Button` do kit.
  subpieceSlots: ["button"],
  render: (probe) => (
    <YearField
      {...probe}
      label="Ano fiscal"
      defaultValue={2026}
      min={2020}
      max={2030}
      clearable
      hint="O ano do balanço"
      defaultOpen
    />
  ),
  extra: [() => <YearField label="Ano de fundação" defaultValue={1998} readonly />],
});
