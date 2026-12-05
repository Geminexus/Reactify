import { cloneElement, type ReactElement, type ReactNode } from "react";

import { Button, type ButtonProps } from "../button/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import { useKit } from "../../../lib/kit-provider";
import { disabledReasonText } from "../../../lib/disabled-reason";
import type { KitIcons } from "../../../lib/icons";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import type { KitRounded } from "../../../foundations/vocabulary";
import type { ConfirmOptions } from "../../feedback/confirm-dialog/confirm-dialog";
import { ActionMenuItems } from "./action-menu-items";

interface ActionBase {
  /** Chave estável da ação na lista. */
  id: string;
  /** Verbo do que acontece ("Duplicar", "Exportar"); é o nome acessível. */
  label: string;
  /** Ícone (elemento de qualquer biblioteca). Ação destrutiva sem ícone recebe o de alerta. */
  icon?: ReactNode;
  /** `false` tira a ação da tela (sem permissão, sem sentido no contexto). */
  show?: boolean;
  /**
   * `true` desabilita. Um texto desabilita e explica o porquê: na barra vira
   * tooltip; no menu, uma linha abaixo do rótulo.
   */
  disabled?: boolean | string;
  /** Apaga ou interrompe: tom de erro, ícone e texto, sempre no fim do menu. */
  destructive?: boolean;
  /** Em andamento: desabilita a ação e, na barra, mostra o indicador no botão. */
  loading?: boolean;
  /**
   * Pede confirmação antes do `onSelect` (o `confirm()` do kit): título,
   * descrição e o verbo do botão. O tom destrutivo vem do `destructive` da
   * ação. Cancelar não roda nada. Só em ação sem `href`.
   */
  confirm?: Omit<ConfirmOptions, "destructive">;
}

/**
 * Uma ação descrita por configuração; a mesma forma serve ao menu, à barra e à
 * paleta de comandos. Com `href`, a ação é navegação e vira um link de verdade
 * (pelo `KitProvider`): abre em nova aba, mostra o destino e o leitor de tela
 * a anuncia como link.
 */
export type ActionConfig = ActionBase &
  (
    | { onSelect: () => void; href?: undefined }
    | {
        /** Destino da navegação. */
        href: string;
        /** Efeito extra ao seguir o link (registro, fechar um painel). */
        onSelect?: () => void;
        /** Link não pede confirmação: confirme no destino. */
        confirm?: undefined;
      }
  );

/** Ações que aparecem: as com `show: false` saem. */
export function visibleActions(actions: ReadonlyArray<ActionConfig>): ActionConfig[] {
  return actions.filter((action) => action.show !== false);
}

/** Motivo de uma ação desabilitada, quando `disabled` é texto não vazio. */
export function disabledReason(action: Omit<ActionConfig, "id">): string | undefined {
  return disabledReasonText(action.disabled);
}

/** Ícone a desenhar: a destrutiva nunca fica só no texto (ganha o `warning` do kit). */
export function actionIcon(action: Omit<ActionConfig, "id">, icons: KitIcons): ReactNode {
  return action.icon ?? (action.destructive ? icons.warning : undefined);
}

/**
 * As partes internas do menu, para `classNames`: `popup` (a caixa do menu
 * aberto), `item` (cada item), `icon` (a casa do ícone do item), `reason` (o
 * motivo de uma ação desabilitada) e `separator` (o fio antes das
 * destrutivas). A raiz, o botão de reticências, é o `className`.
 */
export const actionMenuParts = ["popup", "item", "icon", "reason", "separator"] as const;
export type ActionMenuPart = (typeof actionMenuParts)[number];

/**
 * Sem `trigger`, as props nativas (`id`, `data-*`, `aria-*`, `disabled` com
 * motivo, `variant`, `color`) vão ao botão de reticências; com `trigger`, ao
 * elemento dado.
 */
export interface ActionMenuProps extends Omit<
  ButtonProps,
  "children" | "size" | "className" | "classNames" | "onClick"
> {
  /**
   * Elemento que abre o menu no lugar do botão de reticências ("Exportar ▾"):
   * vira o ativador, com o papel e o estado de menu. Padrão: o botão de
   * reticências.
   */
  trigger?: ReactElement;
  /** Classes extras no ativador (o botão de reticências ou o `trigger`); vencem as do kit no merge. */
  className?: string;
  /** Classes por parte (`actionMenuParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<ActionMenuPart>;
  /**
   * Ações do menu, na ordem: `id`, `label`, `icon?`, `onSelect` (ou `href`),
   * `show?` (`false` tira a ação), `disabled?` (texto vira o motivo, abaixo
   * do rótulo), `destructive?`, `loading?` e `confirm?` (pergunta antes de rodar).
   */
  actions: ReadonlyArray<ActionConfig>;
  /**
   * Nome acessível do botão de reticências. Sem ele, o `moreActions` das
   * mensagens. Com `trigger`, o nome vem do próprio elemento.
   */
  label?: string;
  /** Raio do botão de reticências no lugar do raio do papel do botão (dentro de um quadro, o raio aninhado). */
  rounded?: KitRounded;
}

/**
 * Menu de ações atrás do botão de reticências, ou de um ativador livre
 * (`trigger`). As destrutivas vão para o fim, separadas das demais. Sem ação
 * visível, não desenha nada.
 *
 * @example
 * <ActionMenu actions={[{ id: "duplicate", label: "Duplicar", onSelect: duplicate }]} />
 *
 * `rounded` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `ActionMenu`, ou a `global`); `className` e `classNames` também.
 */
export function ActionMenu(allProps: ActionMenuProps) {
  const { actions, trigger, label, rounded, className, classNames, ...nativeProps } =
    useKitDefaults("ActionMenu", allProps);
  const { messages, icons } = useKit();
  if (visibleActions(actions).length === 0) return null;

  // As props nativas vão ao ativador: o botão de reticências ou o elemento
  // dado, cujas classes somam às do `className`.
  const activator = trigger ? (
    cloneElement(trigger as ReactElement<{ className?: string }>, {
      ...nativeProps,
      ...(className && {
        className: cn((trigger.props as { className?: string }).className, className),
      }),
    })
  ) : (
    <Button
      variant="text"
      color="neutral"
      {...nativeProps}
      size="icon"
      rounded={rounded}
      className={className}
      aria-label={label ?? nativeProps["aria-label"] ?? messages.moreActions}
    >
      {icons.more}
    </Button>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={activator} />
      <DropdownMenuContent
        align="end"
        className={cn("w-auto max-w-80 min-w-52", classNames?.popup)}
      >
        <ActionMenuItems actions={actions} classNames={classNames} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
