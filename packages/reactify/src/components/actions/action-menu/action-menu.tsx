import { useId, type ReactNode } from "react";

import { Button } from "../button/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import { useKit } from "../../../lib/kit-provider";
import { disabledReasonText } from "../../../lib/disabled-reason";
import type { KitIcons } from "../../../lib/icons";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import type { KitRounded } from "../../../foundations/vocabulary";
import type { ConfirmOptions } from "../../feedback/confirm-dialog/confirm-dialog";
import { runAction } from "./run-action";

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

export interface ActionMenuProps {
  /** Classes extras no botão de reticências; vencem as do kit no merge. */
  className?: string;
  /** Classes por parte (`actionMenuParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<ActionMenuPart>;
  /**
   * Ações do menu, na ordem: `id`, `label`, `icon?`, `onSelect` (ou `href`),
   * `show?` (`false` tira a ação), `disabled?` (texto vira o motivo, abaixo
   * do rótulo), `destructive?`, `loading?` e `confirm?` (pergunta antes de rodar).
   */
  actions: ReadonlyArray<ActionConfig>;
  /** Nome acessível do botão que abre o menu. Sem ele, o `moreActions` das mensagens. */
  label?: string;
  /** Raio do botão de reticências no lugar do raio do papel do botão (dentro de um quadro, o raio aninhado). */
  rounded?: KitRounded;
}

/**
 * Menu de ações atrás do botão de reticências. As destrutivas vão para o fim,
 * separadas das demais. Sem ação visível, não desenha nada.
 *
 * `rounded` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `ActionMenu`, ou a `global`); `className` e `classNames` também.
 */
export function ActionMenu(allProps: ActionMenuProps) {
  const { actions, label, rounded, className, classNames } = useKitDefaults("ActionMenu", allProps);
  const { messages, icons } = useKit();
  const visible = visibleActions(actions);
  if (visible.length === 0) return null;
  const regular = visible.filter((action) => !action.destructive);
  const destructive = visible.filter((action) => action.destructive);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="text"
            color="neutral"
            size="icon"
            rounded={rounded}
            className={className}
            aria-label={label ?? messages.moreActions}
          >
            {icons.more}
          </Button>
        }
      />
      <DropdownMenuContent
        align="end"
        className={cn("w-auto max-w-80 min-w-52", classNames?.popup)}
      >
        {regular.map((action) => (
          <ActionMenuItem key={action.id} action={action} classNames={classNames} />
        ))}
        {regular.length > 0 && destructive.length > 0 && (
          <DropdownMenuSeparator className={classNames?.separator} />
        )}
        {destructive.map((action) => (
          <ActionMenuItem key={action.id} action={action} classNames={classNames} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ActionMenuItem({
  action,
  classNames,
}: {
  action: ActionConfig;
  classNames?: ClassNames<ActionMenuPart>;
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
