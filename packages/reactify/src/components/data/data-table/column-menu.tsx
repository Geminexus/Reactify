import { Columns3Icon } from "lucide-react";

import { Button } from "../../actions/button/button";
import type { ColumnConfig } from "./columns";
import { useKit } from "../../../lib/kit-provider";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";

/** Colunas que o menu pode esconder: as de dados (a de ações e a seleção ficam sempre). */
export function hideableColumns<R>(columns: ColumnConfig<R>[]): ColumnConfig<R>[] {
  return columns.filter((column) => column.type !== "actions");
}

/**
 * Menu de mostrar e esconder colunas da `DataTable` (`columnVisibility`). A
 * última coluna de dados visível não sai: a tabela nunca fica só com a
 * seleção e as ações.
 */
export function ColumnMenu<R>({
  columns,
  hidden,
  onHiddenChange,
}: {
  columns: ColumnConfig<R>[];
  hidden: ReadonlySet<string>;
  onHiddenChange: (hidden: ReadonlySet<string>) => void;
}) {
  const { messages } = useKit();
  const hideable = hideableColumns(columns);
  const visibleCount = hideable.filter((column) => !hidden.has(column.id)).length;

  const toggle = (id: string, visible: boolean) => {
    const next = new Set(hidden);
    if (visible) next.delete(id);
    else next.add(id);
    onHiddenChange(next);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="text" color="neutral" size="sm" className="@max-2xl:min-h-11">
            <Columns3Icon aria-hidden />
            {messages.columns}
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-auto max-w-80 min-w-52">
        {hideable.map((column) => {
          const visible = !hidden.has(column.id);
          return (
            <DropdownMenuCheckboxItem
              key={column.id}
              checked={visible}
              disabled={visible && visibleCount === 1}
              onCheckedChange={(checked) => toggle(column.id, checked)}
              // A mesma altura de toque do menu de ações; o item travado
              // fica legível (sem a opacidade do primitivo).
              className="min-h-11 text-ui data-disabled:text-muted-foreground data-disabled:opacity-100 sm:min-h-9"
            >
              {column.header}
            </DropdownMenuCheckboxItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
