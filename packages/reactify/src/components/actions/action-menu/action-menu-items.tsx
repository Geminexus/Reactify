import { useId, type ReactNode } from "react";

import {
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
} from "../../../primitives/dropdown-menu";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { mergeItemProps } from "../../../lib/item-props";
import {
  actionIcon,
  actionItemState,
  actionName,
  disabledReason,
  visibleActions,
  type ActionConfig,
  type ActionItemPropsFn,
} from "./action-config";
import { runAction } from "./run-action";
import { useActionRun } from "./action-pending";

/** As partes dos itens que os dois menus (`ActionMenu`, `ContextMenu`) repassam. */
export type ActionMenuItemsPart = "item" | "icon" | "reason" | "separator";

/** O prefixo do `data-slot` dos itens: o da raiz do menu que os desenha. */
export type ActionMenuItemsSlot = "action-menu" | "context-menu" | "user-menu" | "menubar";

// Os atributos de estado do item são do kit: o `itemProps` não os troca.
const actionOwnedKeys = ["aria-busy"] as const;

interface ItemsProps {
  classNames?: ClassNames<ActionMenuItemsPart>;
  /** Props do elemento de cada item (`itemProps` da peça). */
  itemProps?: ActionItemPropsFn;
  slot: ActionMenuItemsSlot;
}

/**
 * Os itens de um menu de ações, para dentro de um `Menu` ou `ContextMenu` do
 * Base UI: as visíveis na ordem dada e as destrutivas no fim, separadas.
 * Interno: o `ActionMenu` e o `ContextMenu` desenham os itens por aqui.
 */
export function ActionMenuItems({
  actions,
  ...shared
}: ItemsProps & { actions: ReadonlyArray<ActionConfig> }) {
  const visible = visibleActions(actions);
  const regular = visible.filter((action) => !action.destructive);
  const destructive = visible.filter((action) => action.destructive);
  return (
    <>
      {regular.map((action) => (
        <ActionMenuItem key={action.id} action={action} {...shared} />
      ))}
      {regular.length > 0 && destructive.length > 0 && (
        <DropdownMenuSeparator
          data-slot={`${shared.slot}-separator`}
          className={shared.classNames?.separator}
        />
      )}
      {destructive.map((action) => (
        <ActionMenuItem key={action.id} action={action} {...shared} />
      ))}
    </>
  );
}

/**
 * Um item de ação. O `end` é o que fica no fim da linha (o atalho, na
 * `Menubar`). Interno: os menus de ações e a `Menubar` desenham o item por aqui.
 */
export function ActionMenuItem({
  action,
  classNames,
  itemProps,
  slot,
  end,
}: ItemsProps & { action: ActionConfig; end?: ReactNode }) {
  const labelId = useId();
  const reasonId = useId();
  const { linkRenderer: renderLink, icons } = useKit();
  // Roda no host do diálogo do menu (fica montado quando o menu fecha; sem ele,
  // o da raiz); o `onSelect` assíncrono deixa o item em andamento sozinho.
  const { loading, run } = useActionRun(action);
  // Em andamento, o indicador do kit (girando; parado com movimento reduzido)
  // ocupa a casa do ícone.
  const icon = loading ? (
    <KitIcon name="loading" className="motion-spin" />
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
            data-slot={`${slot}-reason`}
            className={cn("text-meta font-normal whitespace-normal", classNames?.reason)}
          >
            {reason}
          </span>
        )}
      </span>
      {end !== undefined && end !== null && (
        <span data-slot={`${slot}-item-end`} className="ms-auto flex shrink-0 items-center ps-6">
          {end}
        </span>
      )}
    </>
  );
  // O motivo precisa ser legível: no lugar da opacidade do primitivo, só o
  // rótulo e o ícone ficam apagados.
  const className = cn(
    "min-h-(--density-item-height) items-start py-2 text-ui data-disabled:text-muted-foreground data-disabled:opacity-100",
    classNames?.item,
  );
  const variant = action.destructive ? "destructive" : "default";
  // As props do app no elemento do item, mescladas às do kit (o kit vence no
  // estado; classes somam; o clique do kit roda antes do do app).
  const state = actionItemState({ disabled: action.disabled, loading });
  const appProps = itemProps?.(action, state);
  const withItemProps = <K extends Record<string, unknown>>(kit: K) =>
    mergeItemProps(kit, appProps, actionOwnedKeys);
  // Rótulo em nó com `textValue`: o nome é o texto, sem o selo ao lado.
  const name = actionName(action);
  const naming = name ? { "aria-label": name } : { "aria-labelledby": labelId };

  // Navegação habilitada vira link; desabilitada, item comum (link não tem
  // estado desabilitado).
  if (action.href !== undefined && !state.disabled) {
    return (
      <DropdownMenuLinkItem
        variant={variant}
        // O mesmo conteúdo vai ao renderer e como filho: no `render`, as props do
        // elemento devolvido vencem as do item.
        // As props do `itemProps` chegam ao `linkRenderer`, como na Nav (sem
        // as do estado, que são do kit); o Base UI encadeia os eventos dele
        // com os do item.
        render={renderLink(
          action.href,
          content,
          mergeItemProps({}, appProps, actionOwnedKeys) as LinkRenderProps,
        )}
        closeOnClick
        data-slot={`${slot}-item`}
        // Link não pergunta: o `runAction` avisa em dev se vier `confirm`.
        onClick={() => void runAction(action)}
        {...naming}
        className={className}
      >
        {content}
      </DropdownMenuLinkItem>
    );
  }

  return (
    <DropdownMenuItem
      variant={variant}
      disabled={state.disabled}
      {...withItemProps({
        "data-slot": `${slot}-item`,
        // O menu fecha no clique; a confirmação ou o diálogo, se houver, abrem em seguida.
        onClick: () => void run(),
        "aria-busy": loading || undefined,
        ...naming,
        "aria-describedby": reason ? reasonId : undefined,
        className,
      })}
    >
      {content}
    </DropdownMenuItem>
  );
}
