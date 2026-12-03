import { useId, useLayoutEffect, useState, type HTMLAttributes } from "react";

import { Button, buttonStyle } from "../button/button";
import {
  ActionMenu,
  actionIcon,
  disabledReason,
  visibleActions,
  type ActionConfig,
} from "../action-menu/action-menu";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { IconSlot } from "../../../lib/icon-slot";
import type { ClassNames } from "../../../lib/customization";
import { cn } from "../../../lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../primitives/tooltip";
import type { KitRounded } from "../../../foundations/vocabulary";

/**
 * Superfície da barra. `plain`: solta, sem fundo, para o cabeçalho de uma
 * página ou o rodapé de um painel. `bar`: barra de ferramentas com fundo de
 * folha (`card`), fio e raio `lg`, para ficar sobre a área que ela comanda.
 */
export type ActionBarVariant = "plain" | "bar";

/**
 * As partes internas da barra, para `classNames`: `action` (o botão de cada
 * ação comum) e `primary` (o botão da ação principal). A raiz é o `className`.
 */
export const actionBarParts = ["action", "primary"] as const;
export type ActionBarPart = (typeof actionBarParts)[number];

export interface ActionBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Superfície da barra. Padrão: `plain`. */
  variant?: ActionBarVariant;
  /** Classes por parte (`actionBarParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<ActionBarPart>;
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
 *
 * `variant`, `className` e `classNames` aceitam padrão pelo `KitProvider` e
 * pelo `KitDefaults` (chave `ActionBar`). Os botões da barra têm variante e
 * cor fixas (primária `flat`, demais `outlined`): os padrões de `variant` e
 * `color` do `Button` não os alcançam.
 */
export function ActionBar(allProps: ActionBarProps) {
  const {
    variant = "plain",
    primary,
    actions,
    overflowBelow,
    className,
    classNames,
    ...props
  } = useKitDefaults("ActionBar", allProps);
  // Ref por estado: a barra pode nascer vazia (null) e aparecer depois.
  const [bar, setBar] = useState<HTMLDivElement | null>(null);
  const width = useElementWidth(bar);
  const collapsed = overflowBelow !== undefined && width !== undefined && width < overflowBelow;
  const visible = visibleActions(actions);
  const inline = collapsed ? [] : visible.filter((action) => !action.destructive);
  const overflow = collapsed ? visible : visible.filter((action) => action.destructive);
  const showPrimary = primary && primary.show !== false;
  // Raio aninhado: dentro da barra (`lg`, 14px, com `p-1`), os botões ficam
  // com 14 − 4 = 10px (`sm`); a borda de carregamento acompanha o raio.
  const innerRounded = variant === "bar" ? "sm" : undefined;

  if (!showPrimary && visible.length === 0) return null;

  return (
    <div
      {...props}
      ref={setBar}
      data-slot="action-bar"
      data-variant={variant}
      // Sempre na largura do contêiner: a medida não depende do conteúdo, e o
      // recolher não oscila. Como barra, a medida é a da área de dentro (sem
      // fio nem padding), a mesma que os botões disputam.
      className={cn(
        "flex w-full items-center justify-end gap-2",
        collapsed ? "flex-nowrap" : "flex-wrap",
        // O `--surface` repete o fundo para peças fixas de dentro cobrirem o
        // que rola sem destoar, como no `Card`.
        variant === "bar" &&
          "rounded-lg border border-border bg-card p-1 text-card-foreground [--surface:var(--card)]",
        className,
      )}
    >
      {inline.map((action) => (
        <ActionButton
          key={action.id}
          action={action}
          variant="outlined"
          color="neutral"
          rounded={innerRounded}
          className={classNames?.action}
        />
      ))}
      {!collapsed && <ActionMenu actions={overflow} rounded={innerRounded} />}
      {showPrimary && (
        <ActionButton
          action={primary}
          variant="flat"
          color={primary.destructive ? "destructive" : "primary"}
          rounded={innerRounded}
          // Recolhida no celular, a primária ocupa a linha (alvo grande no polegar).
          className={cn(collapsed && "max-sm:flex-1", classNames?.primary)}
        />
      )}
      {/* Recolhida, "Mais ações" vai ao fim, na mesma linha da primária. */}
      {collapsed && <ActionMenu actions={overflow} rounded={innerRounded} />}
    </div>
  );
}

function ActionButton({
  action,
  variant,
  color,
  rounded: ownRounded,
  className,
}: {
  action: ActionConfig;
  variant: "flat" | "outlined";
  color: "primary" | "neutral" | "destructive";
  rounded?: KitRounded;
  className?: string;
}) {
  // O raio padrão do `Button` vale também para a ação-link, que desenha a
  // cara do botão por `buttonStyle` sem passar pelo `Button`.
  // O `className` dos padrões do `Button` também chega ao link com a cara do
  // botão (o `Button` resolve o dele sozinho).
  const { rounded, className: linkClassName } = useKitDefaults("Button", {
    rounded: ownRounded,
    className,
  });
  const reasonId = useId();
  const { linkRenderer: renderLink, icons } = useKit();
  const icon = actionIcon(action, icons);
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
          className: cn(buttonStyle({ variant, color, rounded }).className, linkClassName),
        })}
      </span>
    );
  }

  const button = (
    <Button
      variant={variant}
      color={color}
      rounded={rounded}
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
