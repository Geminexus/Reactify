import { ActionBar } from "../../actions/action-bar/action-bar";
import type { ActionConfig } from "../../actions/action-menu/action-menu";
import { Button } from "../../actions/button/button";
import type { DataTableSlotProps } from "./data-table-types";
import { useKit } from "../../../lib/kit-provider";
import { useOptionalTheme } from "../../../lib/theme";
import { cn } from "../../../lib/utils";

// A faixa de lote da `DataTable`, num módulo à parte: a `ActionBar` (e o menu
// dela) só entra no pacote de quem tem ações em lote (`lazy-table-parts`).

/**
 * Faixa que aparece com linhas marcadas: quantas, limpar, e as ações em lote.
 * É uma ilha do tema oposto (escura no claro, clara no escuro; escura sem
 * `KitProvider` de tema): `bg-background` e `text-foreground` da ilha, com os
 * pares de contraste que esse tema já tem, e os botões de sempre. Fica presa
 * à base da tela enquanto a tabela passa dela, 12px acima do rodapé fixo (o
 * grupo do `TableView`); no fim da tabela, volta ao fluxo, entre as linhas e
 * o rodapé. Entra sem empurrar as linhas e sem cobrir a paginação, com sombra
 * para se soltar da página. No cartão (abaixo do `cardBelow`), em que o rodapé não
 * prende, ela mesma prende 12px acima da base (e da `mobileNav`).
 */
export function BulkBar({
  count,
  actions,
  onClear,
  className,
  countClassName,
  actionBar,
}: {
  count: number;
  actions: ActionConfig[];
  onClear: () => void;
  /** A parte `bulkBar` da `DataTable`. */
  className?: string;
  /** A parte `bulkCount` (a contagem). */
  countClassName?: string;
  /** O `slotProps.bulkBar` (a `ActionBar` das ações). */
  actionBar?: Partial<DataTableSlotProps["bulkBar"]>;
}) {
  const { messages, icons } = useKit();
  const island = useOptionalTheme()?.resolvedTheme === "dark" ? "light" : "dark";
  return (
    <div
      role="region"
      aria-label={messages.bulkActions}
      className={cn(
        island,
        "flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-foreground shadow-md motion-rise-in",
        "table-card:sticky table-card:bottom-[calc(var(--shell-sticky-bottom,0px)+--spacing(3))] table-card:z-10",
        className,
      )}
    >
      <p
        data-slot="data-table-bulk-count"
        // Alvo do foco quando o "Selecionar os N" some (ver `SelectFilteredButton`).
        tabIndex={-1}
        className={cn(
          "rounded-xs text-ui font-medium tabular-nums outline-none focus-visible:focus-outline",
          countClassName,
        )}
        aria-live="polite"
      >
        {messages.selectedCount(count)}
      </p>
      {/* No contêiner estreito (toque), o alvo chega a 44px. */}
      <Button
        variant="text"
        color="neutral"
        size="sm"
        className="table-card:min-h-11"
        onClick={onClear}
      >
        {icons.clear}
        {messages.clearSelection}
      </Button>
      {/* Base de 12rem: sem espaço ao lado da contagem (celular), as ações descem
          para a linha de baixo em vez de espremer e encavalar os botões. */}
      <div className="ml-auto min-w-0 flex-1 basis-48">
        {/* As ações do lote ficam à vista: descem de linha em vez de recolher. */}
        <ActionBar {...actionBar} actions={actions} overflowBelow={false} />
      </div>
    </div>
  );
}
