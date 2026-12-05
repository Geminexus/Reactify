import { useState, type HTMLAttributes, type ReactNode } from "react";

import { ActionButton } from "./action-button";
import { buttonHeights } from "../button/button-parts";
import { ActionMenu, visibleActions, type ActionConfig } from "../action-menu/action-menu";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { hasContent, type ClassNames } from "../../../lib/customization";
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
 * `children`; o `gap` dele, `gap-2` por padrão, separa as peças de dentro),
 * `action` (o botão de cada ação comum) e `primary` (o botão da ação
 * principal). A raiz é o `className`.
 */
export const actionBarParts = ["start", "action", "primary"] as const;
export type ActionBarPart = (typeof actionBarParts)[number];

/** Sem `size` próprio: o dos padrões do `Button`, o mesmo que os botões da barra recebem. */
const noButtonSize: { size?: keyof typeof buttonHeights } = {};

/** Largura da barra, em px, abaixo da qual ela recolhe quando `overflowBelow` não vem. */
const defaultOverflowBelow = 360;

export interface ActionBarProps extends HTMLAttributes<HTMLDivElement>, KitCommonProps {
  /**
   * Conteúdo do início da barra, à esquerda ("3 selecionados", um filtro).
   * Encolhe antes das ações. Texto solto (string ou número) corta com o texto
   * inteiro em tooltip. A largura do início vem do conteúdo e entra na medida
   * do recolher: texto longo dentro de um elemento vai num `TruncatedText`,
   * senão ele é medido já encolhido.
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
   * A barra mede a própria largura; num contêiner do tamanho do conteúdo
   * (ações num cabeçalho em linha), passe `false`. No `headerActions` do
   * `Card`, o `false` já vem por padrão.
   */
  overflowBelow?: number | false;
}

/**
 * Largura natural do início, medida no invólucro do tamanho do conteúdo: a
 * que ele ocupa mais o que o corte do texto esconde. Não depende de a barra
 * estar recolhida nem da largura das ações, então o recolher não oscila.
 */
function startWidth(start: Element): number {
  let width = start.scrollWidth;
  for (const clipped of start.querySelectorAll('[data-slot="truncated-text"]')) {
    width += clipped.scrollWidth - clipped.clientWidth;
  }
  return width;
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
  const [start, setStart] = useState<HTMLDivElement | null>(null);
  // Os botões da barra seguem o `size` dos padrões do `Button`; o início acompanha.
  const { size: buttonSize = "md" } = useKitDefaults("Button", noButtonSize);
  const hasStart = hasContent(children);
  const text = typeof children === "string" || typeof children === "number" ? children : null;
  // O início, pelo observer compartilhado do kit. O texto entra nos deps: cortado,
  // ele cresce sem mudar a caixa do início.
  const startSize = useElementMeasure(start, startWidth, 0, [text]);
  // A content box da barra, pelo mesmo observer, menos o início e o vão.
  const collapsed = useElementMeasure(
    bar,
    // Sem caixa (jsdom, `display: none`) não há medida: a barra não recolhe.
    (element, entry) => {
      if (overflowBelow === false || !hasBox(element, entry)) return false;
      const gap = startSize > 0 ? Number.parseFloat(getComputedStyle(element).columnGap) || 0 : 0;
      return contentWidth(element, entry) - startSize - gap < overflowBelow;
    },
    false,
    [overflowBelow, startSize],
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
      // Na largura do contêiner: num contêiner de largura dada (página,
      // painel), a medida não depende das ações e o recolher não oscila. Num
      // contêiner do tamanho do conteúdo, a barra se vê estreita: lá, use
      // `overflowBelow={false}`. Como barra, a medida é a da área de dentro
      // (sem fio nem padding), a mesma que os botões disputam.
      className={cn(
        "flex w-full items-center gap-2",
        // Sem início, a raiz é que alinha as ações (o `className` do app,
        // como `justify-start`, continua valendo).
        !hasStart && ["justify-end", wrap],
        // Com início, as ações que não cabem ao lado dele descem juntas para a
        // linha de baixo (alinhadas ao fim pelo `ms-auto`).
        hasStart && "flex-wrap",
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
          // Base mínima de 8rem: se ela, o vão e as ações não cabem, o grupo
          // das ações desce de linha e o início nunca vai a 0. Cabendo, cresce
          // até o espaço livre e o texto longo corta, sem quebrar linha.
          className={cn(
            // A altura dos botões da barra (o tamanho dos padrões do `Button`):
            // sozinho na linha, o texto não encosta no fio da barra, e ao lado
            // deles não deixa a linha mais alta.
            "flex min-w-0 flex-[1_999_min(8rem,100%)] items-center gap-2 text-ui tabular-nums",
            buttonHeights[buttonSize].minHeight,
            variant === "bar" && "ps-2",
            classNames?.start,
          )}
        >
          {/* Do tamanho do conteúdo: é ele que se mede, então a medida do
              recolher não depende da largura das ações e não oscila. */}
          <div ref={setStart} className="flex w-fit max-w-full min-w-0 items-center gap-[inherit]">
            {text !== null ? <TruncatedText text={String(text)} /> : children}
          </div>
        </div>
      )}
      {hasActions && (
        <div
          // Sem início, o grupo some do layout (`contents`) e as ações ficam
          // direto na raiz; com ele, vão juntas para o fim.
          className={
            hasStart
              ? cn(
                  // O grupo não encolhe (os botões passariam por cima do início,
                  // ou quebrariam linha por arredondamento): sem lugar ao lado
                  // da base do início, desce de linha. Maior que a barra,
                  // quebra linha dentro dela.
                  "ms-auto flex max-w-full shrink-0 items-center justify-end gap-2",
                  wrap,
                  // Recolhido no celular, o grupo cresce e a primária ocupa o que sobra.
                  collapsed && "max-sm:flex-1",
                )
              : "contents"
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
