import { useId } from "react";

import { Button } from "../../actions/button/button";
import { ColumnHeaderText, columnText, type ColumnConfig } from "./columns";
import { useKit } from "../../../lib/kit-provider";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";

/** Colunas que o menu pode esconder: as de dados (a de ações e a seleção ficam sempre). */
export function hideableColumns<R>(
  columns: readonly ColumnConfig<R>[],
): readonly ColumnConfig<R>[] {
  return columns.filter((column) => column.type !== "actions");
}

/**
 * Menu de mostrar e esconder colunas da `DataTable` (`columnVisibility`). A
 * última coluna de dados visível não sai: a tabela nunca fica só com a
 * seleção e as ações. A coluna `lockedId` (a do nome, quando a linha abre)
 * também não: fica marcada, desabilitada e com o motivo na descrição.
 */
export function ColumnMenu<R>({
  columns,
  hidden,
  onHiddenChange,
  lockedId,
}: {
  columns: readonly ColumnConfig<R>[];
  hidden: ReadonlySet<string>;
  onHiddenChange: (hidden: ReadonlySet<string>) => void;
  /** A coluna que não sai (a do nome, que leva o link ou o nome da linha que abre). */
  lockedId?: string;
}) {
  const { messages, icons } = useKit();
  const reasonId = useId();
  const hideable = hideableColumns(columns);
  const visibleCount = hideable.filter(
    (column) => column.id === lockedId || !hidden.has(column.id),
  ).length;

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
          <Button variant="text" color="neutral" size="sm" className="table-card:min-h-11">
            {icons.columns}
            {messages.columns}
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-auto max-w-80 min-w-52">
        {hideable.map((column) => {
          const locked = column.id === lockedId;
          const visible = locked || !hidden.has(column.id);
          return (
            <DropdownMenuCheckboxItem
              key={column.id}
              checked={visible}
              disabled={locked || (visible && visibleCount === 1)}
              onCheckedChange={(checked) => toggle(column.id, checked)}
              // O texto da busca por letra (typeahead), também com o `header` em nó.
              label={columnText(column)}
              aria-describedby={locked ? reasonId : undefined}
              // A mesma altura de toque do menu de ações; o item travado
              // fica legível (sem a opacidade do primitivo).
              className="min-h-(--density-item-height) text-ui data-disabled:text-muted-foreground data-disabled:opacity-100"
            >
              {locked ? (
                <span className="flex flex-col py-1">
                  <ColumnHeaderText column={column} />
                  {/* Fora do nome acessível: entra como descrição do item. */}
                  <span id={reasonId} aria-hidden className="text-meta">
                    {messages.columnLockedName}
                  </span>
                </span>
              ) : (
                <ColumnHeaderText column={column} />
              )}
            </DropdownMenuCheckboxItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
