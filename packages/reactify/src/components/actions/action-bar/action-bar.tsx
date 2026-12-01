import { useId, useLayoutEffect, useState } from "react";

import { Button, buttonStyle } from "../button/button";
import {
  ActionMenu,
  actionIcon,
  disabledReason,
  visibleActions,
  type ActionConfig,
} from "../action-menu/action-menu";
import { useKit } from "../../../lib/kit-provider";
import { IconSlot } from "../../../lib/icon-slot";
import { cn } from "../../../lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../primitives/tooltip";

export interface ActionBarProps {
  /** A ação principal da área; sempre à vista, no fim da barra (recolhida, logo antes de "Mais ações"). */
  primary?: ActionConfig;
  /** As demais ações, na ordem em que aparecem. */
  actions: ReadonlyArray<ActionConfig>;
  /**
   * Largura da própria barra, em px, abaixo da qual só a primária fica à
   * vista e as demais vão para "Mais ações". A barra ocupa a largura do
   * contêiner, então recolhe igual num painel estreito, num diálogo ou no
   * celular. Sem valor, nunca recolhe.
   */
  overflowBelow?: number;
}

/**
 * Barra de ações de uma página ou painel. A ação destrutiva nunca fica lado a
 * lado com a primária: vai sempre para "Mais ações", no fim do menu. Se a
 * destrutiva precisa ficar à vista, ela é a `primary` (com `destructive`).
 */
export function ActionBar({ primary, actions, overflowBelow }: ActionBarProps) {
  // Ref por estado: a barra pode nascer vazia (null) e aparecer depois.
  const [bar, setBar] = useState<HTMLDivElement | null>(null);
  const width = useElementWidth(bar);
  const collapsed = overflowBelow !== undefined && width !== undefined && width < overflowBelow;
  const visible = visibleActions(actions);
  const inline = collapsed ? [] : visible.filter((action) => !action.destructive);
  const overflow = collapsed ? visible : visible.filter((action) => action.destructive);
  const showPrimary = primary && primary.show !== false;

  if (!showPrimary && visible.length === 0) return null;

  return (
    <div
      ref={setBar}
      data-slot="action-bar"
      // Sempre na largura do contêiner: a medida não depende do conteúdo, e o
      // recolher não oscila.
      className={cn(
        "flex w-full items-center justify-end gap-2",
        collapsed ? "flex-nowrap" : "flex-wrap",
      )}
    >
      {inline.map((action) => (
        <ActionButton key={action.id} action={action} variant="outlined" color="neutral" />
      ))}
      {!collapsed && <ActionMenu actions={overflow} />}
      {showPrimary && (
        <ActionButton
          action={primary}
          variant="flat"
          color={primary.destructive ? "destructive" : "primary"}
          // Recolhida no celular, a primária ocupa a linha (alvo grande no polegar).
          className={collapsed ? "max-sm:flex-1" : undefined}
        />
      )}
      {/* Recolhida, "Mais ações" vai ao fim, na mesma linha da primária. */}
      {collapsed && <ActionMenu actions={overflow} />}
    </div>
  );
}

function ActionButton({
  action,
  variant,
  color,
  className,
}: {
  action: ActionConfig;
  variant: "flat" | "outlined";
  color: "primary" | "neutral" | "destructive";
  className?: string;
}) {
  const reasonId = useId();
  const { linkRenderer: renderLink } = useKit();
  const icon = actionIcon(action);
  const reason = disabledReason(action);
  const content = (
    <>
      {icon && <IconSlot>{icon}</IconSlot>}
      {action.label}
    </>
  );

  // Navegação habilitada é um link com a cara do botão (papel de link, não de
  // botão); desabilitada, botão, porque link não tem estado desabilitado.
  if (action.href !== undefined && !action.disabled) {
    return (
      <span onClick={action.onSelect} className="contents">
        {renderLink(action.href, content, {
          className: cn(buttonStyle({ variant, color }).className, className),
        })}
      </span>
    );
  }

  const button = (
    <Button
      variant={variant}
      color={color}
      disabled={Boolean(action.disabled)}
      // Com motivo, o botão desabilitado segue focável e com ponteiro, para o
      // tooltip abrir no teclado e no mouse.
      focusableWhenDisabled={Boolean(reason)}
      aria-describedby={reason ? reasonId : undefined}
      onClick={action.onSelect}
      className={className}
    >
      {content}
    </Button>
  );

  if (!reason) return button;

  return (
    <>
      <Tooltip>
        <TooltipTrigger render={button} />
        <TooltipContent className="text-meta">{reason}</TooltipContent>
      </Tooltip>
      {/* O tooltip só existe aberto; a descrição acessível fica sempre. */}
      <span id={reasonId} className="sr-only">
        {reason}
      </span>
    </>
  );
}

/** Largura do elemento, acompanhada por `ResizeObserver`; antes da medida, `undefined`. */
function useElementWidth(element: HTMLElement | null): number | undefined {
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => {
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return width;
}
