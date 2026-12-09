import { useEffect, useId, useState, type ReactNode } from "react";

import { ActionButton, type ActionButtonSlotProps } from "./action-button";
import { fitActions, type FitItem } from "./fit-actions";
import type { ActionBarPart, ActionBarSlotProps, ActionBarVariant } from "./action-bar";
import { Button } from "../button/button";
import {
  ActionMenu,
  actionIcon,
  type ActionConfig,
  type ActionMenuProps,
  type ActionOverflow,
} from "../action-menu/action-menu";
import { actionText } from "../action-menu/action-config";
import { useKit } from "../../../lib/kit-provider";
import {
  mergeSlotProps,
  type ClassNames,
  type ItemDomProps,
  type SlotProps,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { contentWidth, hasBox, useElementMeasure } from "../../../lib/resize-store";
import { cn } from "../../../lib/utils";
import { textOf } from "../../../lib/item-text";
import type { KitRounded } from "../../../foundations/vocabulary";

/*
 * Peças internas da `ActionBar`: a medida do recolher (o molde e a conta), o
 * início, o grupo das ações, o estilo das subpeças e os avisos de dev. Nada
 * daqui sai pela raiz do pacote.
 */

/**
 * Larguras naturais, em px, dos botões do molde: os das ações à vista ou
 * recolhíveis, a primária e "Mais ações", nessa ordem. Em texto, para a
 * medida só mudar o estado quando uma largura muda.
 */
function ghostWidths(ghost: Element): string {
  return Array.from(ghost.children, (child) => Math.ceil(child.getBoundingClientRect().width)).join(
    ",",
  );
}

/** A medida do recolher: o molde (larguras naturais) e a conta na barra. */
export function useBarFit({
  bar,
  overflowBelow,
  startSize,
  resolved,
  candidates,
  primaryAction,
  buttonSize,
  variant,
}: {
  bar: HTMLDivElement | null;
  overflowBelow: number | false;
  startSize: number;
  resolved: ReadonlyArray<{ action: ActionConfig; overflow: ActionOverflow }>;
  candidates: ReadonlyArray<{ action: ActionConfig; overflow: ActionOverflow }>;
  primaryAction: ActionConfig | undefined;
  buttonSize: string;
  variant: ActionBarVariant;
}) {
  const showPrimary = primaryAction !== undefined;
  // O molde só existe quando há o que recolher ação por ação.
  const withGhost = overflowBelow !== false && candidates.some((item) => item.overflow === "auto");
  const [ghost, setGhost] = useState<HTMLDivElement | null>(null);
  // O que muda a largura dos botões sem mudar a caixa do molde: refaz a medida.
  // O texto do rótulo em nó sai do `textValue` (sem ele, avisa em dev).
  const ghostKey = withGhost
    ? [
        ...candidates.map(
          ({ action }) => `${actionText(action, "ActionBar")}:${String(action.loading ?? false)}`,
        ),
        primaryAction && actionText(primaryAction, "ActionBar"),
      ].join("\u0000")
    : "";
  // O que muda o recolher sem mudar largura nenhuma: refaz a conta.
  const fitKey = resolved
    .map(({ action, overflow }) => `${action.id}:${overflow}:${action.priority ?? ""}`)
    .join("\u0000");
  const widths = useElementMeasure(ghost, ghostWidths, "", [ghostKey, buttonSize, variant]);
  // A content box da barra, pelo mesmo observer, menos o início e o vão.
  // Devolve texto (estável): `null` sem medida, `collapsed` ou `fit:` com os
  // ids recolhidos. As larguras do molde são naturais e não dependem do
  // resultado: a medida não oscila.
  const fit = useElementMeasure<string | null>(
    bar,
    (element, entry) =>
      computeFit(element, entry, {
        overflowBelow,
        startSize,
        widths: withGhost && widths !== "" ? widths.split(",").map(Number) : null,
        resolved,
        candidateCount: candidates.length,
        showPrimary: Boolean(showPrimary),
      }),
    null,
    [overflowBelow, startSize, widths, withGhost, ghostKey, fitKey, showPrimary],
  );
  return { fit, withGhost, setGhost };
}

/** O início da barra (`start`), com o invólucro do tamanho do conteúdo que se mede. */
export function ActionBarStart({
  setStart,
  minHeight,
  variant,
  className,
  children,
}: {
  setStart: (node: HTMLDivElement | null) => void;
  minHeight: string;
  variant: ActionBarVariant;
  className: string | undefined;
  children: ReactNode;
}) {
  return (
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
        minHeight,
        variant === "bar" && "ps-2",
        className,
      )}
    >
      {/* Do tamanho do conteúdo: é ele que se mede, então a medida do
          recolher não depende da largura das ações e não oscila. */}
      <div ref={setStart} className="flex w-fit max-w-full min-w-0 items-center gap-[inherit]">
        {children}
      </div>
    </div>
  );
}

/** O grupo das ações: as à vista, "Mais ações" e a primária. */
export function ActionBarActions({
  hasStart,
  collapsed,
  onlyPrimary,
  wrap,
  inline,
  overflow,
  primaryAction,
  looks,
  menuProps,
  domOf,
}: {
  hasStart: boolean;
  collapsed: boolean;
  onlyPrimary: boolean;
  wrap: string;
  inline: ReadonlyArray<ActionConfig>;
  overflow: ReadonlyArray<ActionConfig>;
  primaryAction: ActionConfig | undefined;
  looks: BarLooks;
  menuProps: Partial<ActionMenuProps>;
  domOf: (action: ActionConfig) => ItemDomProps | undefined;
}) {
  return (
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
              // Recolhido no celular, o grupo cresce e a primária ocupa o que sobra;
              // com ação à vista, ele ocupa a linha toda (base 100%) e desce inteiro,
              // em vez de se espalhar ao lado do início.
              collapsed && (onlyPrimary ? "max-sm:flex-1" : "max-sm:flex-[1_1_100%]"),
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
          buttonProps={looks.button}
          itemProps={domOf(action)}
        />
      ))}
      {!onlyPrimary && <ActionMenu actions={overflow} {...menuProps} />}
      {primaryAction && (
        <ActionButton
          action={primaryAction}
          variant="flat"
          color="primary"
          buttonProps={looks.primary}
          itemProps={domOf(primaryAction)}
        />
      )}
      {/* Recolhida só com a primária, "Mais ações" vai ao fim, na mesma linha
          dela. Com `never` à vista, fica antes dela: sem lugar, a primária
          desce sozinha e ocupa a linha. */}
      {onlyPrimary && <ActionMenu actions={overflow} {...menuProps} />}
    </div>
  );
}

/** O estilo das subpeças da barra: o do kit, somado ao `slotProps` (que vence). */
export interface BarLooks {
  button: Partial<ActionButtonSlotProps>;
  primary: Partial<ActionButtonSlotProps>;
  /** A primária no molde: sem o `max-sm:flex-1` da recolhida (mede a largura natural). */
  ghostPrimary: Partial<ActionButtonSlotProps>;
  menu: Partial<ActionBarSlotProps["overflowMenu"]>;
}

export function barLooks({
  innerRounded,
  collapsed,
  destructive,
  classNames,
  slotProps,
}: {
  innerRounded: KitRounded | undefined;
  collapsed: boolean;
  destructive: boolean;
  classNames: ClassNames<ActionBarPart> | undefined;
  slotProps: SlotProps<ActionBarSlotProps> | undefined;
}): BarLooks {
  const primaryBase = {
    variant: "flat" as const,
    color: destructive ? ("destructive" as const) : ("primary" as const),
    rounded: innerRounded,
  };
  return {
    button: mergeSlotProps<ActionButtonSlotProps>(
      {
        variant: "outlined",
        color: "neutral",
        rounded: innerRounded,
        className: classNames?.action,
      },
      slotProps?.button,
    ),
    primary: mergeSlotProps<ActionButtonSlotProps>(
      {
        ...primaryBase,
        // Recolhida no celular, a primária ocupa a linha (alvo grande no polegar).
        className: cn(collapsed && "max-sm:flex-1", classNames?.primary),
      },
      slotProps?.primaryButton,
    ),
    ghostPrimary: mergeSlotProps<ActionButtonSlotProps>(
      { ...primaryBase, className: classNames?.primary },
      slotProps?.primaryButton,
    ),
    menu: mergeSlotProps<ActionBarSlotProps["overflowMenu"]>(
      { rounded: innerRounded },
      slotProps?.overflowMenu,
    ),
  };
}

/**
 * O recolher a partir da content box da barra, menos o início e o vão.
 * Devolve texto (estável): `null` sem medida, `collapsed` ou `fit:` com os
 * ids recolhidos. As larguras do molde (`widths`: as candidatas, a primária e
 * "Mais ações") são naturais e não dependem do resultado: a medida não oscila.
 */
function computeFit(
  element: Element,
  entry: ResizeObserverEntry | undefined,
  {
    overflowBelow,
    startSize,
    widths,
    resolved,
    candidateCount,
    showPrimary,
  }: {
    overflowBelow: number | false;
    startSize: number;
    widths: number[] | null;
    resolved: ReadonlyArray<{ action: ActionConfig; overflow: ActionOverflow }>;
    candidateCount: number;
    showPrimary: boolean;
  },
): string | null {
  // Sem caixa (jsdom, `display: none`) não há medida: a barra não recolhe.
  if (overflowBelow === false || !hasBox(element, entry)) return null;
  const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
  const available = contentWidth(element, entry) - startSize - (startSize > 0 ? gap : 0);
  // Sem molde (ou antes dele), só o limite de `overflowBelow` decide.
  if (!widths) return available < overflowBelow ? "collapsed" : "fit:";
  // O molde tem só as candidatas, na ordem; as `always` não ocupam a linha.
  let next = 0;
  const items: FitItem[] = resolved.map(({ action, overflow }) => ({
    id: action.id,
    width: overflow === "always" ? 0 : (widths[next++] ?? 0),
    overflow,
    priority: action.priority,
  }));
  const result = fitActions({
    items,
    available,
    primaryWidth: showPrimary ? (widths[candidateCount] ?? 0) : 0,
    menuWidth: widths.at(-1) ?? 0,
    gap,
    collapseBelow: overflowBelow,
  });
  return result.collapsed ? "collapsed" : `fit:${result.overflowed.join("\u0000")}`;
}

/** Combinações que a barra não segue: avisa como corrigir. */
export function useBarWarnings(
  resolved: ReadonlyArray<{ action: ActionConfig }>,
  primaryAction: ActionConfig | undefined,
) {
  const destructiveShown = resolved
    .filter(({ action }) => action.destructive && action.overflow && action.overflow !== "always")
    .map(({ action }) => action.id)
    .join(", ");
  const primaryOverflow =
    primaryAction && (primaryAction.overflow !== undefined || primaryAction.priority !== undefined);
  useEffect(() => {
    if (destructiveShown) {
      warnOnce(
        `ActionBar: a ação destrutiva (${destructiveShown}) vai sempre para "Mais ações"; \`overflow\` nela é ignorado. Para deixá-la à vista, passe-a como \`primaryAction\`.`,
      );
    }
    if (primaryOverflow) {
      warnOnce(
        "ActionBar: a `primaryAction` fica sempre à vista; `overflow` e `priority` nela são ignorados. Tire-os, ou passe a ação em `actions`.",
      );
    }
  }, [destructiveShown, primaryOverflow]);
}

/**
 * O molde: cada botão na largura natural, invisível, inerte e fora da
 * leitura, numa caixa de tamanho 0 que recorta tudo (não cria rolagem nem
 * conta como texto cortado). A medida sai dele, nunca dos botões à vista,
 * então não depende do resultado. Fica montado (o observer acompanha fonte
 * que carrega e breakpoint de tela ou de contêiner que muda o tamanho do
 * botão), mas sem texto nem nome no DOM: o rótulo em texto é conteúdo gerado
 * pelo CSS (`attr(data-label)`), que o `getByText` do Testing Library e do
 * Playwright não leem, e o "Mais ações" do molde não tem `aria-label`. Assim
 * o teste do app que consulta por texto ou por rótulo acha só o botão à
 * vista (exceção: o rótulo em nó, ver `GhostButton`). Cada botão leva também
 * a `className` do `itemProps`, que pode mudar a largura.
 */
export function ActionBarGhost({
  setGhost,
  candidates,
  primaryAction,
  looks,
  domOf,
}: {
  setGhost: (node: HTMLDivElement | null) => void;
  candidates: ReadonlyArray<ActionConfig>;
  primaryAction: ActionConfig | undefined;
  looks: BarLooks;
  domOf: (action: ActionConfig) => ItemDomProps | undefined;
}) {
  const { icons } = useKit();
  const ghostId = useId();
  return (
    <div
      aria-hidden
      inert
      className="pointer-events-none invisible absolute start-0 top-0 size-0 overflow-hidden"
    >
      <div ref={setGhost} className="flex w-max items-center">
        {candidates.map((action) => (
          <GhostButton
            key={action.id}
            action={action}
            look={looks.button}
            className={domOf(action)?.className}
          />
        ))}
        {primaryAction && (
          <GhostButton
            action={primaryAction}
            look={looks.ghostPrimary}
            className={domOf(primaryAction)?.className}
          />
        )}
        <Button
          variant="text"
          color="neutral"
          size="icon"
          rounded={looks.menu.rounded}
          className={looks.menu.className}
          // Nome vazio, que aponta para uma caixa vazia: o botão fica sem
          // nome a consultar (e o `Button` não avisa da falta dele).
          aria-label=""
          aria-labelledby={ghostId}
        >
          {icons.more}
        </Button>
      </div>
      <span id={ghostId} />
    </div>
  );
}

/**
 * O botão de uma ação no molde de medida: a mesma caixa do `ActionButton`
 * (ícone, carregando, variante, raio e classes), com o rótulo em texto só em
 * conteúdo gerado pelo CSS. Sem texto no DOM, nenhuma consulta por texto o
 * acha; sem motivo do desabilitado, não há a descrição duplicada.
 *
 * O rótulo em nó (um selo ao lado do verbo) entra como ele é, inerte e
 * `aria-hidden`, para a largura medida ser a do botão à vista: o `textValue`
 * seria mais estreito que o nó. O preço é o texto do nó existir duas vezes no
 * DOM (o `getByText` acha os dois; consulte pelo papel e nome, que ignoram o
 * molde). Na chave da medida (`ghostKey`), o rótulo em nó entra pelo
 * `textValue`: trocar o nó sem trocar o `textValue` não refaz a medida até o
 * próximo redimensionar.
 */
function GhostButton({
  action,
  look,
  className,
}: {
  action: ActionConfig;
  look: Partial<ActionButtonSlotProps>;
  /** A `className` do `itemProps` da ação, que soma à do estilo. */
  className?: string;
}) {
  const { icons } = useKit();
  const text = textOf(action.label, undefined, undefined);
  return (
    <Button
      variant={look.variant}
      color={look.color}
      rounded={look.rounded}
      classNames={look.classNames}
      loading={action.loading}
      prependIcon={actionIcon(action, icons)}
      className={cn(look.className, className)}
    >
      {text === undefined ? (
        action.label
      ) : (
        <span data-label={text} className="before:content-[attr(data-label)]" />
      )}
    </Button>
  );
}
