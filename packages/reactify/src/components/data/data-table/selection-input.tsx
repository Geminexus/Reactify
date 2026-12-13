import { RowRadio } from "./row-radio";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Checkbox } from "../../../primitives/checkbox";
import { checkboxShapeClass } from "../../../lib/checkbox-shape";

// Os controles da seleção da `DataTable` (caixa, radio e o "marcar a página"),
// num módulo à parte: só a tabela com seleção os baixa (`lazy-table-parts`).

/**
 * O controle da linha: a caixa (múltipla) ou o radio (única), fora do Tab
 * (pelo teclado, quem marca é a linha, com Espaço).
 */
export function SelectionInput({
  mode,
  label,
  selected,
  locked,
  onToggle,
}: {
  mode: "single" | "multiple";
  /** Nome da linha, para o nome acessível. */
  label: string;
  selected: boolean;
  locked: boolean;
  onToggle: () => void;
}) {
  const { messages } = useKit();
  if (mode === "single") {
    return <RowRadio checked={selected} label={label} onToggle={onToggle} disabled={locked} />;
  }
  return (
    <Checkbox
      aria-label={messages.selectRow(label)}
      tabIndex={-1}
      // No cartão (celular), a área de toque chega a 44px (16 + 2 × 14).
      className={cn(checkboxShapeClass, "table-card:after:-inset-3.5")}
      checked={selected}
      disabled={locked}
      onCheckedChange={onToggle}
    />
  );
}

/** A caixa do "marcar a página", dentro do `<label>` do cabeçalho. */
export function SelectAllCheckbox(props: {
  checked: boolean;
  indeterminate: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return <Checkbox {...props} className={checkboxShapeClass} />;
}
