import { useId } from "react";

import {
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
} from "../../../primitives/dropdown-menu";
import { useKit } from "../../../lib/kit-provider";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { actionIcon, disabledReason, visibleActions, type ActionConfig } from "./action-config";
import { runAction } from "./run-action";

/** As partes dos itens que os dois menus (`ActionMenu`, `ContextMenu`) repassam. */
export type ActionMenuItemsPart = "item" | "icon" | "reason" | "separator";

/**
 * Os itens de um menu de ações, para dentro de um `Menu` ou `ContextMenu` do
 * Base UI: as visíveis na ordem dada e as destrutivas no fim, separadas.
 * Interno: o `ActionMenu` e o `ContextMenu` desenham os itens por aqui.
 */
export function ActionMenuItems({
  actions,
  classNames,
}: {
  actions: ReadonlyArray<ActionConfig>;
  classNames?: ClassNames<ActionMenuItemsPart>;
}) {
  const visible = visibleActions(actions);
  const regular = visible.filter((action) => !action.destructive);
  const destructive = visible.filter((action) => action.destructive);
  return (
    <>
      {regular.map((action) => (
        <ActionMenuItem key={action.id} action={action} classNames={classNames} />
      ))}
      {regular.length > 0 && destructive.length > 0 && (
        <DropdownMenuSeparator className={classNames?.separator} />
      )}
      {destructive.map((action) => (
        <ActionMenuItem key={action.id} action={action} classNames={classNames} />
      ))}
    </>
  );
}

function ActionMenuItem({
  action,
  classNames,
}: {
  action: ActionConfig;
  classNames?: ClassNames<ActionMenuItemsPart>;
}) {
  const labelId = useId();
  const reasonId = useId();
  const { linkRenderer: renderLink, icons } = useKit();
  // Em andamento, o indicador do kit (girando; parado com movimento reduzido)
  // ocupa a casa do ícone.
  const icon = action.loading ? (
    <KitIcon name="loading" className="animate-spin motion-reduce:animate-none" />
  ) : (
    actionIcon(action, icons)
  );
  const reason = disabledReason(action);
  const content = (
    <>
      {icon && <IconSlot className={cn("mt-0.5", classNames?.icon)}>{icon}</IconSlot>}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span id={labelId}>{action.label}</span>
        {reason && (
          <span
            id={reasonId}
            className={cn("text-meta font-normal whitespace-normal", classNames?.reason)}
          >
            {reason}
          </span>
        )}
      </span>
    </>
  );
  // O motivo precisa ser legível: no lugar da opacidade do primitivo, só o
  // rótulo e o ícone ficam apagados.
  const className = cn(
    "min-h-11 items-start py-2 text-ui data-disabled:text-muted-foreground data-disabled:opacity-100 sm:min-h-9",
    classNames?.item,
  );
  const variant = action.destructive ? "destructive" : "default";

  // Navegação habilitada vira link; desabilitada, item comum (link não tem
  // estado desabilitado).
  if (action.href !== undefined && !action.disabled && !action.loading) {
    return (
      <DropdownMenuLinkItem
        variant={variant}
        // O mesmo conteúdo vai ao renderer e como filho: no `render`, as props do
        // elemento devolvido vencem as do item.
        render={renderLink(action.href, content, {})}
        closeOnClick
        // Link não pergunta: o `runAction` avisa em dev se vier `confirm`.
        onClick={() => void runAction(action)}
        aria-labelledby={labelId}
        className={className}
      >
        {content}
      </DropdownMenuLinkItem>
    );
  }

  return (
    <DropdownMenuItem
      variant={variant}
      disabled={Boolean(action.disabled) || action.loading === true}
      // O menu fecha no clique; a confirmação, se houver, abre em seguida.
      onClick={() => void runAction(action)}
      aria-busy={action.loading || undefined}
      aria-labelledby={labelId}
      aria-describedby={reason ? reasonId : undefined}
      className={className}
    >
      {content}
    </DropdownMenuItem>
  );
}
