import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import { resolvePartClass } from "../../../lib/customization";
import { cn } from "../../../lib/utils";
import { disabledReason, groupContains, type NavGroup } from "./nav";
import {
  FlyoutChild,
  ItemTip,
  stateMarks,
  testId,
  useReasonDescription,
  type MenuItemProps,
} from "./nav-menu-items";
import { withItemProps } from "./render-nav-link";

/*
 * O grupo de primeiro nível que abre os filhos num menu (flyout): o da
 * `NavList` (ao lado, no rail e no `submenu="flyout"`) e o da `AppBar`
 * (embaixo, na navegação em linha). Interno: não sai pela raiz do pacote.
 */

/** O estado do grupo, que as classes do botão recebem. */
export interface NavFlyoutState {
  active: boolean;
  disabled: boolean;
}

export interface NavFlyoutProps extends MenuItemProps {
  group: NavGroup;
  /** Lado em que o menu abre: ao lado (`right`, a lista) ou embaixo (`bottom`, a barra). */
  side: "right" | "bottom";
  /** Lado da dica do motivo (e do rótulo no rail). Padrão: `right`. */
  tipSide?: "top" | "right" | "bottom";
  /** As classes do botão, pelo estado do grupo (o kit da peça e o `classNames` dela). */
  triggerClassName: (state: NavFlyoutState) => string;
  /** O corpo do botão: ícone, rótulo, contagem e o indicador do menu. */
  body: ReactNode;
  /** Nome acessível do botão quando o rótulo não aparece (rail recolhido). */
  triggerLabel?: string;
  /** Rail recolhido: a dica traz o rótulo e o menu o mostra no topo. */
  collapsed?: boolean;
  /** O texto do rótulo, para a dica do rail. */
  railText?: string;
  /** O `data-slot` do botão, quando a peça o marca como parte (`app-bar-nav-item`). */
  slot?: string;
}

/**
 * O grupo como botão de menu. Abre no hover, no clique, no Enter, no Espaço
 * e na seta; Esc fecha e devolve o foco ao botão. Desabilitado, não abre e
 * segue focável, descrito pelo motivo. Os filhos são links, ações e o
 * terceiro nível como submenu (`FlyoutChild`).
 */
export function NavFlyout({
  group,
  side,
  tipSide = "right",
  triggerClassName,
  body,
  triggerLabel,
  collapsed = false,
  railText,
  slot,
  activeId,
  classNames,
  itemProps,
  where = "NavList",
}: NavFlyoutProps) {
  const active = groupContains(group, activeId);
  const disabled = Boolean(group.disabled);
  const reason = disabledReason(group.disabled);
  const description = useReasonDescription(reason);
  const state = { active, disabled };
  const items = group.children.map((child) => (
    <FlyoutChild
      key={child.id}
      child={child}
      level={2}
      activeId={activeId}
      classNames={classNames}
      itemProps={itemProps}
      where={where}
    />
  ));
  const hover = useHoverClose();
  const props = withItemProps(
    {
      ...(slot !== undefined ? { "data-slot": slot } : {}),
      "data-nav-id": group.id,
      ...stateMarks(state),
      ...testId(group),
      // No kit (e não no JSX): o `onPointerEnter` do `itemProps` encadeia depois.
      onPointerEnter: hover.cancel,
      ...(disabled ? { "aria-disabled": "true" as const } : {}),
      ...(disabled && reason ? { "aria-describedby": description.describedBy } : {}),
      ...(triggerLabel !== undefined ? { "aria-label": triggerLabel } : {}),
      className: triggerClassName(state),
    },
    itemProps,
    group,
    { ...state, level: 1 },
  );
  return (
    // Desabilitado, o menu não abre (nem no hover, no clique ou no Enter).
    <DropdownMenu
      open={!disabled && hover.open}
      onOpenChange={(next, details) => !disabled && hover.onOpenChange(next, details)}
    >
      {/* Recolhido, o grupo ganha a dica com o rótulo, como os links; ela
          fica sempre na árvore para o botão (e o foco) não ser recriado. */}
      <ItemTip reason={reason} railText={railText} collapsed={collapsed} side={tipSide}>
        <DropdownMenuTrigger
          // Hover abre como o clique e o Enter: nunca o único caminho.
          openOnHover
          {...props}
        >
          {body}
          {disabled && description.text}
        </DropdownMenuTrigger>
      </ItemTip>
      <DropdownMenuContent
        side={side}
        align="start"
        onPointerEnter={hover.cancel}
        onPointerLeave={hover.leave}
        finalFocus={hover.finalFocus}
        className={cn("w-auto max-w-80 min-w-48", resolvePartClass(classNames?.submenu, state))}
      >
        {/* Recolhido, o botão não mostra o rótulo: ele vem no topo do menu. */}
        {collapsed ? (
          <DropdownMenuGroup>
            <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
            {items}
          </DropdownMenuGroup>
        ) : (
          items
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Tempo para o ponteiro atravessar o vão entre o botão e o menu.
const hoverCloseDelay = 150;

/**
 * O flyout aberto pelo hover fecha quando o ponteiro sai do botão e de todos
 * os menus dele. Com um submenu do terceiro nível aberto, o Base UI segura o
 * menu de cima aberto, e ele ficaria na tela sem ninguém em cima. A saída
 * vale para a árvore inteira: o React leva o `pointerleave` do submenu (em
 * portal) ao menu de cima só quando o ponteiro sai dos dois. Aberto pelo
 * clique ou pelo teclado, o menu segue aberto até Esc ou clique fora.
 */
function useHoverClose() {
  const [open, setOpen] = useState(false);
  const byHover = useRef(false);
  // Fechado pela saída do ponteiro, o foco não volta ao botão: voltaria a
  // segurar aberto o rail da Drawer, que se abre com o foco dentro.
  const closedByLeave = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancel = () => clearTimeout(timer.current);
  useEffect(() => cancel, []);
  return {
    open,
    cancel,
    onOpenChange: (next: boolean, details: { reason: string }) => {
      cancel();
      if (next) {
        byHover.current = details.reason === "trigger-hover";
        closedByLeave.current = false;
      }
      setOpen(next);
    },
    leave: () => {
      if (!byHover.current) return;
      cancel();
      timer.current = setTimeout(() => {
        closedByLeave.current = true;
        setOpen(false);
      }, hoverCloseDelay);
    },
    finalFocus: () => !closedByLeave.current,
  };
}
