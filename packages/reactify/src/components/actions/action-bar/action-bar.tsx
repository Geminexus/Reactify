import { useState, type HTMLAttributes, type ReactNode } from "react";

import { ActionButton } from "./action-button";
import { ActionMenu, visibleActions, type ActionConfig } from "../action-menu/action-menu";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { useKitDefaults } from "../../../lib/kit-defaults";
import type { ClassNames } from "../../../lib/customization";
import { contentWidth, hasBox, useElementMeasure } from "../../../lib/resize-store";
import { cn } from "../../../lib/utils";

/**
 * Superfície da barra. `plain`: solta, sem fundo, para o cabeçalho de uma
 * página ou o rodapé de um painel. `bar`: barra de ferramentas com fundo de
 * folha (`card`), fio e raio `lg`, para ficar sobre a área que ela comanda.
 */
export type ActionBarVariant = "plain" | "bar";

/**
 * As partes internas da barra, para `classNames`: `start` (o início, com o
 * `children`), `action` (o botão de cada ação comum) e `primary` (o botão da
 * ação principal). A raiz é o `className`.
 */
export const actionBarParts = ["start", "action", "primary"] as const;
export type ActionBarPart = (typeof actionBarParts)[number];

/** Largura da barra, em px, abaixo da qual ela recolhe quando `overflowBelow` não vem. */
const defaultOverflowBelow = 360;

export interface ActionBarProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Conteúdo do início da barra, à esquerda ("3 selecionados", um filtro).
   * Encolhe antes das ações; texto corta com o texto inteiro em tooltip.
   */
  children?: ReactNode;
  /** Superfície da barra. Padrão: `plain`. */
  variant?: ActionBarVariant;
  /** Classes por parte (`actionBarParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<ActionBarPart>;
  /** A ação principal da área; sempre à vista, no fim da barra (recolhida, logo antes de "Mais ações"). */
  primaryAction?: ActionConfig;
  /** As demais ações, na ordem em que aparecem. Padrão: nenhuma. */
  actions?: ReadonlyArray<ActionConfig>;
  /**
   * Largura, em px, que sobra para as ações (a barra menos o início) abaixo
   * da qual só a primária fica à vista e as demais vão para "Mais ações". A
   * barra ocupa a largura do contêiner, então recolhe igual num painel
   * estreito, num diálogo ou no celular. Padrão: 360. `false` nunca recolhe.
   */
  overflowBelow?: number | false;
}

/**
 * Largura natural do início: a que ele ocupa mais o que o corte do texto
 * esconde. Não depende de a barra estar recolhida (o início não cresce), então
 * o recolher não oscila.
 */
function startWidth(bar: Element): number {
  const start = bar.querySelector(':scope > [data-slot="action-bar-start"]');
  if (!start) return 0;
  let width = start.scrollWidth;
  for (const clipped of start.querySelectorAll('[data-slot="truncated-text"]')) {
    width += clipped.scrollWidth - clipped.clientWidth;
  }
  const gap = Number.parseFloat(getComputedStyle(bar).columnGap) || 0;
  return width + gap;
}

/**
 * Barra de ações de uma página, painel ou seleção: o `children` no início e
 * as ações no fim. A ação destrutiva nunca fica lado a lado com a primária:
 * vai sempre para "Mais ações", no fim do menu. Se a destrutiva precisa ficar
 * à vista, ela é a `primaryAction` (com `destructive`). Ação com `confirm`
 * pergunta antes de rodar; com `loading`, fica desabilitada com o indicador.
 * Com `aria-label`, a barra é um `group` com esse nome.
 *
 * @example
 * <ActionBar primaryAction={{ id: "send", label: "Enviar fatura", onSelect: send }} />
 *
 * `variant`, `overflowBelow`, `className` e `classNames` aceitam padrão pelo
 * `KitProvider` e pelo `KitDefaults` (chave `ActionBar`). Os botões da barra
 * têm variante e cor fixas (primária `flat`, demais `outlined`): os padrões
 * de `variant` e `color` do `Button` não os alcançam.
 */
export function ActionBar(allProps: ActionBarProps) {
  const {
    children,
    variant = "plain",
    primaryAction,
    actions = [],
    overflowBelow = defaultOverflowBelow,
    className,
    classNames,
    ...props
  } = useKitDefaults("ActionBar", allProps);
  // Ref por estado: a barra pode nascer vazia (null) e aparecer depois.
  const [bar, setBar] = useState<HTMLDivElement | null>(null);
  const hasStart = children !== undefined && children !== null && children !== false;
  // A content box da barra, pelo observer compartilhado do kit, menos o início.
  const collapsed = useElementMeasure(
    bar,
    // Sem caixa (jsdom, `display: none`) não há medida: a barra não recolhe.
    (element, entry) =>
      overflowBelow !== false &&
      hasBox(element, entry) &&
      contentWidth(element, entry) - startWidth(element) < overflowBelow,
    false,
    // O início muda a medida sem mudar o tamanho da barra.
    [overflowBelow, children],
  );
  const visible = visibleActions(actions);
  const inline = collapsed ? [] : visible.filter((action) => !action.destructive);
  const overflow = collapsed ? visible : visible.filter((action) => action.destructive);
  const showPrimary = primaryAction && primaryAction.show !== false;
  // Raio aninhado: dentro da barra (`lg`, 14px, com `p-1`), os botões ficam
  // com 14 − 4 = 10px (`sm`); a borda de carregamento acompanha o raio.
  const innerRounded = variant === "bar" ? "sm" : undefined;
  const hasActions = showPrimary || visible.length > 0;
  // Recolhida, a primária e "Mais ações" ficam na mesma linha.
  const wrap = collapsed ? "flex-nowrap" : "flex-wrap";

  if (!hasActions && !hasStart) return null;

  return (
    <div
      // Com nome, a barra é um grupo; um `role` explícito vence.
      role={props["aria-label"] || props["aria-labelledby"] ? "group" : undefined}
      {...props}
      ref={setBar}
      data-slot="action-bar"
      data-variant={variant}
      // Sempre na largura do contêiner: a medida não depende do conteúdo, e o
      // recolher não oscila. Como barra, a medida é a da área de dentro (sem
      // fio nem padding), a mesma que os botões disputam.
      className={cn(
        "flex w-full items-center gap-2",
        // Sem início, a raiz é que alinha as ações (o `className` do app,
        // como `justify-start`, continua valendo).
        !hasStart && ["justify-end", wrap],
        // O `--surface` repete o fundo para peças fixas de dentro cobrirem o
        // que rola sem destoar, como no `Card`.
        variant === "bar" &&
          "rounded-lg border border-border bg-card p-1 text-card-foreground [--surface:var(--card)]",
        className,
      )}
    >
      {hasStart && (
        <div
          data-slot="action-bar-start"
          // Não cresce (a largura natural é a medida do recolher) e encolhe
          // antes das ações.
          className={cn(
            "flex min-w-0 flex-initial items-center gap-2 text-ui tabular-nums",
            variant === "bar" && "ps-2",
            classNames?.start,
          )}
        >
          {typeof children === "string" || typeof children === "number" ? (
            <TruncatedText text={String(children)} />
          ) : (
            children
          )}
        </div>
      )}
      {hasActions && (
        <div
          // Sem início, o grupo some do layout (`contents`) e as ações ficam
          // direto na raiz; com ele, vão juntas para o fim.
          className={
            hasStart ? cn("ms-auto flex min-w-0 items-center justify-end gap-2", wrap) : "contents"
          }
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
              action={primaryAction}
              variant="flat"
              color={primaryAction.destructive ? "destructive" : "primary"}
              rounded={innerRounded}
              // Recolhida no celular, a primária ocupa a linha (alvo grande no polegar).
              className={cn(collapsed && "max-sm:flex-1", classNames?.primary)}
            />
          )}
          {/* Recolhida, "Mais ações" vai ao fim, na mesma linha da primária. */}
          {collapsed && <ActionMenu actions={overflow} rounded={innerRounded} />}
        </div>
      )}
    </div>
  );
}
