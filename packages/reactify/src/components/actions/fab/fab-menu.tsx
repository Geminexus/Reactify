import { useId, type ReactElement } from "react";

import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import {
  actionIcon,
  actionItemState,
  actionName,
  disabledReason,
  visibleActions,
  type ActionConfig,
} from "../action-menu/action-config";
import { ActionDialogContext, useActionDialogScope } from "../action-menu/action-dialog";
import { useActionRun } from "../action-menu/action-pending";
import { runAction } from "../action-menu/run-action";
import { useActionDialog } from "../action-menu/use-action-dialog";

/** As partes da pilha de ações que o `Fab` repassa. */
type FabMenuPart = "menu" | "item" | "icon" | "reason";

interface FabMenuProps {
  actions: ReadonlyArray<ActionConfig>;
  open: boolean;
  /** O pedido de abrir ou fechar; `event` é o evento que o causou, quando há. */
  onOpenChange: (open: boolean, details: { event?: Event; cancel?: () => void }) => void;
  /** O botão que abre a pilha (o `Button` do `Fab`). */
  trigger: ReactElement;
  /** O lado da tela em que o botão está: a pilha alinha por ele. */
  side: "start" | "center" | "end";
  part: (name: FabMenuPart) => string | undefined;
}

const alignOf = { start: "start", center: "center", end: "end" } as const;
const itemsAlign = { start: "items-start", center: "items-center", end: "items-end" } as const;

/**
 * A pilha de ações do `Fab` (o "speed dial"): um menu do kit desenhado como
 * pílulas soltas acima do botão, cada uma com o ícone e o rótulo. O foco, as
 * setas, o Esc e o clique fora são os do menu. Interno.
 */
export function FabMenu({ actions, open, onOpenChange, trigger, side, part }: FabMenuProps) {
  // O diálogo de uma ação (`dialog`) fica ao lado do botão, que segue montado
  // quando a pilha fecha.
  const outerDialog = useActionDialogScope();
  const [ownDialog, dialogElement] = useActionDialog(actions);
  const dialogScope =
    outerDialog &&
    actions.every((action) => action.dialog === undefined || outerDialog.owns(action.id))
      ? outerDialog
      : ownDialog;
  const visible = visibleActions(actions);
  // A destrutiva fica no fim, como no menu de ações.
  const ordered = [
    ...visible.filter((action) => !action.destructive),
    ...visible.filter((action) => action.destructive),
  ];
  return (
    <>
      <ActionDialogContext.Provider value={dialogScope}>
        <DropdownMenu open={open} onOpenChange={onOpenChange}>
          <DropdownMenuTrigger render={trigger} />
          <DropdownMenuContent
            side="top"
            align={alignOf[side]}
            sideOffset={4}
            // O respiro da pilha (a sombra) não desalinha as pílulas da borda do botão.
            alignOffset={side === "center" ? 0 : -8}
            data-slot="fab-menu"
            className={cn(
              // Sem caixa: as pílulas flutuam. O respiro guarda a sombra delas
              // dentro da área que rola quando as ações não cabem na altura.
              "flex w-max max-w-[min(20rem,var(--available-width))] min-w-0 flex-col gap-2 rounded-none bg-transparent p-2 shadow-none ring-0",
              itemsAlign[side],
              part("menu"),
            )}
          >
            {ordered.map((action) => (
              <FabMenuItem key={action.id} action={action} part={part} />
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </ActionDialogContext.Provider>
      {dialogElement}
    </>
  );
}

function FabMenuItem({ action, part }: { action: ActionConfig; part: FabMenuProps["part"] }) {
  const labelId = useId();
  const reasonId = useId();
  const { linkRenderer: renderLink, icons } = useKit();
  // O `onSelect` assíncrono deixa a pílula em andamento sozinho.
  const { loading, run } = useActionRun(action);
  const icon = loading ? (
    <KitIcon name="loading" className="motion-spin" />
  ) : (
    actionIcon(action, icons)
  );
  const reason = disabledReason(action);
  const state = actionItemState({ disabled: action.disabled, loading });
  const content = (
    <>
      {icon && (
        <IconSlot className={cn("[&_svg:not([class*='size-'])]:size-5", part("icon"))}>
          {icon}
        </IconSlot>
      )}
      <span className="flex min-w-0 flex-col gap-0.5 text-start">
        <span id={labelId}>{action.label}</span>
        {reason && (
          <span
            id={reasonId}
            data-slot="fab-reason"
            className={cn("text-meta font-normal text-pretty whitespace-normal", part("reason"))}
          >
            {reason}
          </span>
        )}
      </span>
    </>
  );
  const className = cn(
    // A pílula: 48px de altura (alvo de toque), superfície do popover e sombra.
    // Com o motivo do desabilitado em duas linhas, o raio de 24px segue redondo.
    "min-h-12 max-w-full cursor-pointer gap-2.5 rounded-[1.5rem] bg-popover py-2 ps-3.5 pe-4 text-ui font-medium text-popover-foreground shadow-md ring-1 ring-foreground/10",
    "transition-colors duration-(--duration-fast) ease-enter",
    // O motivo precisa ser legível: só o rótulo e o ícone ficam apagados.
    "data-disabled:cursor-not-allowed data-disabled:text-muted-foreground data-disabled:opacity-100",
    part("item"),
  );
  const variant = action.destructive ? "destructive" : "default";
  // Rótulo em nó com `textValue`: o nome é o texto, sem o selo ao lado.
  const name = actionName(action);
  // Com o motivo à vista, o nome sai do conteúdo inteiro (rótulo e motivo): o
  // texto que a pessoa vê está todo no nome (WCAG 2.5.3), sem descrição repetida.
  const naming = name
    ? { "aria-label": name, "aria-describedby": reason ? reasonId : undefined }
    : reason
      ? {}
      : { "aria-labelledby": labelId };

  // Navegação habilitada vira link; desabilitada, item comum.
  if (action.href !== undefined && !state.disabled) {
    return (
      <DropdownMenuLinkItem
        variant={variant}
        render={renderLink(action.href, content, {} as LinkRenderProps)}
        closeOnClick
        data-slot="fab-item"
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
      data-slot="fab-item"
      // A pilha fecha no clique; a confirmação ou o diálogo abrem em seguida.
      onClick={() => void run()}
      aria-busy={loading || undefined}
      {...naming}
      className={className}
    >
      {content}
    </DropdownMenuItem>
  );
}
