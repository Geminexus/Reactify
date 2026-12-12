import type { ComponentPropsWithRef, ReactElement } from "react";

import {
  ContextMenu as ContextMenuRoot,
  ContextMenuContent,
  ContextMenuTrigger,
} from "../../../primitives/context-menu";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import {
  visibleActions,
  type ActionConfig,
  type ActionItemPropsFn,
} from "../action-menu/action-config";
import { ActionMenuItems } from "../action-menu/action-menu-items";
import { ActionDialogContext } from "../action-menu/action-dialog";
import { useActionDialog } from "../action-menu/use-action-dialog";

/**
 * As partes internas do menu de contexto, para `classNames`, as mesmas do
 * `ActionMenu`: `popup` (a caixa do menu aberto), `item` (cada item), `icon`
 * (a casa do ícone do item), `reason` (o motivo de uma ação desabilitada) e
 * `separator` (o fio antes das destrutivas). A raiz, a área que abre o menu, é
 * o `className`.
 */
export const contextMenuParts = ["popup", "item", "icon", "reason", "separator"] as const;
export type ContextMenuPart = (typeof contextMenuParts)[number];

/**
 * Os atributos `data-*` estáveis do menu de contexto (`StateAttribute`), os
 * mesmos do `ActionMenu`, no item. O `data-popup-open` da área aberta e o
 * `data-highlighted` do item em foco vêm do Base UI.
 */
export const contextMenuStates = [
  {
    part: "item",
    attr: "data-variant",
    values: ["default", "destructive"],
    when: "`destructive`: a ação apaga ou interrompe (`destructive`); `default`: as demais.",
  },
  {
    part: "item",
    attr: "data-disabled",
    when: "A ação não roda: `disabled` (com ou sem motivo) ou `loading`.",
  },
] as const satisfies readonly StateAttribute<ContextMenuPart>[];

/**
 * As props nativas (`id`, `data-*`, `aria-*`, eventos, `ref`) vão à área que
 * abre o menu, somadas às do próprio `children`.
 */
export interface ContextMenuProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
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
  /**
   * Props do elemento de cada item (`ActionItemPropsFn`), como no
   * `ActionMenu`: o kit vence no estado do item; classes somam; o clique do
   * kit roda antes do seu.
   *
   * @example
   * itemProps={(action) => ({ "data-testid": `acao-${action.id}` })}
   */
  itemProps?: ActionItemPropsFn;
  /** Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. */
  open?: boolean;
  /** Começa aberto (não controlado). Padrão: `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (o ativador, um item escolhido, Esc, clique fora). */
  onOpenChange?: (open: boolean) => void;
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
  const {
    actions,
    children,
    disabled,
    className,
    classNames,
    itemProps,
    open,
    defaultOpen,
    onOpenChange,
    ...nativeProps
  } = useKitDefaults("ContextMenu", allProps);
  const empty = visibleActions(actions).length === 0;
  // O diálogo de uma ação (`dialog`) fica ao lado do alvo, que segue montado.
  const [openDialog, dialogElement] = useActionDialog(actions);

  return (
    <>
      <ContextMenuRoot
        disabled={disabled || empty}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        <ContextMenuTrigger
          {...nativeProps}
          data-slot="context-menu"
          render={children}
          className={className}
        />
        <ContextMenuContent
          data-slot="context-menu-popup"
          className={cn("w-auto max-w-80 min-w-52", classNames?.popup)}
        >
          <ActionDialogContext.Provider value={openDialog}>
            <ActionMenuItems
              slot="context-menu"
              actions={actions}
              classNames={classNames}
              itemProps={itemProps}
            />
          </ActionDialogContext.Provider>
        </ContextMenuContent>
      </ContextMenuRoot>
      {dialogElement}
    </>
  );
}
