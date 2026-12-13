import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../primitives/select";

// O seletor de itens por página do rodapé da `DataTable`, num módulo à parte:
// só a tabela com mais itens que a menor opção o baixa (`lazy-table-parts`).

/** A lista do seletor; o rótulo à vista fica no rodapé (`labelId`). */
export function PageSizeSelect({
  labelId,
  pageSize,
  options,
  onPageSizeChange,
}: {
  /** O id do rótulo "Itens por página", que dá nome ao gatilho. */
  labelId: string;
  pageSize: number;
  options: readonly number[];
  onPageSizeChange: (pageSize: number) => void;
}) {
  return (
    <Select
      items={options.map((option) => ({ value: option, label: String(option) }))}
      value={pageSize}
      onValueChange={(next) => {
        if (typeof next === "number") onPageSizeChange(next);
      }}
    >
      <SelectTrigger aria-labelledby={labelId} className="tabular-nums table-card:min-h-11">
        <SelectValue />
      </SelectTrigger>
      {/* Abre alinhado à borda inicial do gatilho, que é mais estreito que a lista. */}
      <SelectContent align="start">
        {options.map((option) => (
          <SelectItem key={option} value={option} className="tabular-nums table-card:min-h-11">
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
