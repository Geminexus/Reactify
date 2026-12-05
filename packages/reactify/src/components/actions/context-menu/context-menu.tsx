import type { ReactElement } from "react";

import {
  ContextMenu as ContextMenuRoot,
  ContextMenuContent,
  ContextMenuTrigger,
} from "../../../primitives/context-menu";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { visibleActions, type ActionConfig } from "../action-menu/action-config";
import { ActionMenuItems } from "../action-menu/action-menu-items";

/**
 * As partes internas do menu de contexto, para `classNames`, as mesmas do
 * `ActionMenu`: `popup` (a caixa do menu aberto), `item` (cada item), `icon`
 * (a casa do ícone do item), `reason` (o motivo de uma ação desabilitada) e
 * `separator` (o fio antes das destrutivas). A raiz, a área que abre o menu, é
 * o `className`.
 */
export const contextMenuParts = ["popup", "item", "icon", "reason", "separator"] as const;
export type ContextMenuPart = (typeof contextMenuParts)[number];

export interface ContextMenuProps extends KitCommonProps {
  /**
   * Ações do menu, no mesmo formato do `ActionMenu` (`ActionConfig`): `show`,
   * `disabled` com motivo, `destructive` (no fim, separada), `loading`,
   * `confirm` e `href`.
   */
  actions: ReadonlyArray<ActionConfig>;
  /**
   * A área que abre o menu pelo clique direito ou pelo toque longo (a linha
   * do pedido, o cartão do arquivo). Deve ser um elemento DOM (`<div>`,
   * `<li>`), ou um componente que repasse props e ref ao elemento: é nele que
   * o menu liga os eventos.
   *
   * Deixe a área focável (`tabIndex={0}`) para Shift+F10 e a tecla de menu
   * abrirem o menu no Windows e no Linux. No macOS e no leitor de tela, o
   * caminho é um `ActionMenu` à vista com as mesmas ações; com ele na área,
   * tire o `tabIndex` dela, para não somar duas paradas de Tab por linha.
   */
  children: ReactElement;
  /** Desliga o menu: o clique direito volta a abrir o menu do navegador. */
  disabled?: boolean;
  /** Classes extras na área que abre o menu. */
  className?: string;
  /** Classes por parte (`contextMenuParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<ContextMenuPart>;
}

/**
 * Menu de ações aberto pelo clique direito ou pelo toque longo numa área, com
 * as mesmas `ActionConfig` do `ActionMenu`. É atalho: o clique direito não se
 * descobre e o leitor de tela não sabe que há menu, então as ações seguem
 * alcançáveis por um `ActionMenu` ou botão à vista. Sem ação visível, desenha
 * só a área.
 *
 * @example
 * <ContextMenu actions={orderActions}><div>Pedido PED-1042</div></ContextMenu>
 *
 * `className` e `classNames` aceitam padrão pelo `KitDefaults` (chave
 * `ContextMenu`).
 */
export function ContextMenu(allProps: ContextMenuProps) {
  const { actions, children, disabled, className, classNames } = useKitDefaults(
    "ContextMenu",
    allProps,
  );
  const empty = visibleActions(actions).length === 0;

  return (
    <ContextMenuRoot disabled={disabled || empty}>
      <ContextMenuTrigger render={children} className={className} />
      <ContextMenuContent className={cn("w-auto max-w-80 min-w-52", classNames?.popup)}>
        <ActionMenuItems actions={actions} classNames={classNames} />
      </ContextMenuContent>
    </ContextMenuRoot>
  );
}
