import type { ReactElement } from "react";

import {
  ContextMenu as ContextMenuRoot,
  ContextMenuContent,
  ContextMenuTrigger,
} from "../../../primitives/context-menu";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { visibleActions, type ActionConfig } from "../action-menu/action-menu";
import { ActionMenuItems } from "../action-menu/action-menu-items";

/**
 * As partes internas do menu de contexto, para `classNames`: `menu` (a caixa
 * do menu aberto) e `item` (cada item). A raiz, a área que abre o menu, é o
 * `className`.
 */
export const contextMenuParts = ["menu", "item"] as const;
export type ContextMenuPart = (typeof contextMenuParts)[number];

export interface ContextMenuProps {
  /**
   * Ações do menu, no mesmo formato do `ActionMenu` (`ActionConfig`): `show`,
   * `disabled` com motivo, `destructive` (no fim, separada), `loading`,
   * `confirm` e `href`.
   */
  actions: ReadonlyArray<ActionConfig>;
  /**
   * A área que abre o menu pelo clique direito ou pelo toque longo (a linha
   * do pedido, o cartão do arquivo). Recebe as props do ativador.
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
 * as mesmas `ActionConfig` do `ActionMenu`. É atalho: as ações seguem
 * alcançáveis por um `ActionMenu` ou botão à vista, porque o clique direito
 * não se descobre. No teclado, Shift+F10 (ou a tecla de menu) abre o menu
 * quando a área tem foco. Sem ação visível, desenha só a área.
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
      <ContextMenuContent className={cn("w-auto max-w-80 min-w-52", classNames?.menu)}>
        <ActionMenuItems actions={actions} classNames={{ item: classNames?.item }} />
      </ContextMenuContent>
    </ContextMenuRoot>
  );
}
