import { describeFieldContract } from "../../../test/field-contract";
import { monthFieldParts, monthFieldStates } from "../field-types";
import { MonthField } from "./month-field";

describeFieldContract({
  name: "MonthField",
  slot: "month-field",
  parts: monthFieldParts,
  states: monthFieldStates,
  // A grade dentro do painel (a parte visível é cada célula, `cell`).
  internalSlots: ["month-field-grid"],
  // Os botões do cabeçalho da grade (voltar, o ano, avançar) são o `Button` do kit.
  subpieceSlots: ["button"],
  render: (probe) => (
    <MonthField
      {...probe}
      label="Competência"
      defaultValue="2026-12"
      min="2026-03"
      max="2027-06"
      clearable
      hint="O mês da fatura"
      defaultOpen
    />
  ),
  extra: [() => <MonthField label="Mês de fechamento" defaultValue="2026-01" readonly />],
});
