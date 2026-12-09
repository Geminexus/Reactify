import {
  useCallback,
  useEffect,
  useId,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

import { ActionButton, type ActionButtonSlotProps } from "./action-button";
import { fitActions, type FitItem } from "./fit-actions";
import { Button } from "../button/button";
import { buttonHeights } from "../button/button-sizes";
import {
  ActionMenu,
  actionIcon,
  visibleActions,
  type ActionConfig,
  type ActionItemPropsFn,
  type ActionMenuProps,
  type ActionOverflow,
} from "../action-menu/action-menu";
import { actionItemState, actionText } from "../action-menu/action-config";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import {
  hasContent,
  mergeSlotProps,
  type ClassNames,
  type ItemDomProps,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { contentWidth, hasBox, useElementMeasure } from "../../../lib/resize-store";
import { cn } from "../../../lib/utils";
import { textOf } from "../../../lib/item-text";
import type { KitRounded } from "../../../foundations/vocabulary";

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

/**
 * Os atributos `data-*` estáveis da barra (`StateAttribute`), na raiz: o
 * quanto ela recolheu.
 */
export const actionBarStates = [
  {
    part: "root",
    attr: "data-variant",
    values: ["plain", "bar"],
    when: "A superfície em vigor (`variant`).",
  },
  {
    part: "root",
    attr: "data-overflow",
    values: ["none", "partial", "collapsed"],
    when: "`none`: toda ação `auto` à vista (também no servidor e antes de medir); `partial`: parte delas foi para “Mais ações” por falta de largura; `collapsed`: abaixo de `overflowBelow`, só a primária e as `never` à vista.",
  },
] as const satisfies readonly StateAttribute<ActionBarPart>[];

/**
 * As subpeças do kit que a barra desenha, para o `slotProps`. Somam às do kit
 * (a primária `flat`, as demais `outlined`, o raio aninhado da `bar`) e
 * vencem os padrões do `Button` e do `ActionMenu`.
 */
export interface ActionBarSlotProps {
  /** O botão da `primaryAction`: `variant`, `color`, `rounded`, `className`, `classNames`. */
  primaryButton: ActionButtonSlotProps;
  /** O botão de cada ação comum à vista: `variant`, `color`, `rounded`, `className`, `classNames`. */
  button: ActionButtonSlotProps;
  /** O menu "Mais ações": `rounded`, `className` (o botão de reticências) e `classNames`. */
  overflowMenu: Pick<ActionMenuProps, "rounded" | "className" | "classNames">;
}

/** O `overflow` em vigor: a destrutiva vai sempre para o menu. */
function resolveOverflow(action: ActionConfig): ActionOverflow {
  return action.destructive ? "always" : (action.overflow ?? "auto");
}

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

/** Sem `size` próprio: o dos padrões do `Button`, o mesmo que os botões da barra recebem. */
const noButtonSize: { size?: keyof typeof buttonHeights } = {};

/** Largura da barra, em px, abaixo da qual ela recolhe quando `overflowBelow` não vem. */
const defaultOverflowBelow = 360;

export interface ActionBarProps
  extends Omit<ComponentPropsWithRef<"div">, "children">, KitCommonProps {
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
   * da qual só a primária e as ações `overflow: "never"` ficam à vista e as
   * demais vão para "Mais ações". Acima dela, a barra recolhe ação por ação o
   * que não cabe, pela `priority` de cada uma (sem ela, de trás para frente).
   * A barra ocupa a largura do contêiner, então recolhe igual num painel
   * estreito, num diálogo ou no celular. Padrão: 360. `false` nunca recolhe
   * pela largura (as `always` e as destrutivas seguem no menu).
   * A barra mede a própria largura; num contêiner do tamanho do conteúdo
   * (ações num cabeçalho em linha), passe `false`. No `headerActions` do
   * `Card`, o `false` já vem por padrão.
   */
  overflowBelow?: number | false;
  /**
   * Props do elemento de cada ação (`ActionItemPropsFn`): o botão à vista, a
   * primária e o item de "Mais ações". O kit vence no estado; classes somam;
   * o clique do kit (o `onSelect`, a confirmação) roda antes do seu.
   *
   * @example
   * itemProps={(action) => ({ "data-testid": `acao-${action.id}` })}
   */
  itemProps?: ActionItemPropsFn;
  /**
   * Props das subpeças do kit (`ActionBarSlotProps`): `primaryButton`,
   * `button` e `overflowMenu`. Aceita padrão pelo `KitDefaults` (chave
   * `ActionBar`); a instância vence.
   *
   * @example
   * <ActionBar primaryAction={send} slotProps={{ primaryButton: { variant: "tonal" } }} />
   */
  slotProps?: SlotProps<ActionBarSlotProps>;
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
 * à vista, ela é a `primaryAction` (com `destructive`). Sem largura para
 * tudo, as ações vão para "Mais ações" uma a uma, a de menor `priority`
 * primeiro; `overflow: "never"` deixa uma ação sempre à vista e `"always"`,
 * sempre no menu. O menu guarda a ordem de `actions`. No servidor e antes de
 * medir, toda ação `auto` fica à vista (`data-overflow="none"`). Ação com `confirm`
 * pergunta antes de rodar; com `loading`, fica desabilitada com o indicador.
 * Com `aria-label`, a barra é um `group` com esse nome.
 *
 * @example
 * <ActionBar primaryAction={{ id: "send", label: "Enviar fatura", onSelect: send }} />
 *
 * `variant`, `overflowBelow`, `className`, `classNames` e `slotProps` aceitam
 * padrão pelo `KitProvider` e pelo `KitDefaults` (chave `ActionBar`). Os
 * botões da barra são `flat` na primária e `outlined` nas demais: os padrões
 * de `variant` e `color` do `Button` não os alcançam; troque-os pelo
 * `slotProps` (`primaryButton`, `button`).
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
    slotProps,
    itemProps,
    ref,
    ...props
  } = useKitDefaults("ActionBar", allProps);
  // Ref por estado: a barra pode nascer vazia (null) e aparecer depois.
  const [bar, setBar] = useState<HTMLDivElement | null>(null);
  // A barra se mede pelo estado; a `ref` do app recebe o mesmo elemento.
  const barRef = useCallback(
    (node: HTMLDivElement | null) => {
      setBar(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const [start, setStart] = useState<HTMLDivElement | null>(null);
  // Os botões da barra seguem o `size` dos padrões do `Button`; o início acompanha.
  const { size: buttonSize = "md" } = useKitDefaults("Button", noButtonSize);
  const hasStart = hasContent(children);
  const text = typeof children === "string" || typeof children === "number" ? children : null;
  // O início, pelo observer compartilhado do kit. O texto entra nos deps: cortado,
  // ele cresce sem mudar a caixa do início.
  const startSize = useElementMeasure(start, startWidth, 0, [text]);
  const { icons, messages } = useKit();
  const visible = visibleActions(actions);
  const resolved = visible.map((action) => ({ action, overflow: resolveOverflow(action) }));
  const showPrimary = primaryAction && primaryAction.show !== false;
  // As que disputam a linha: as `never` e as `auto`, na ordem de `actions`.
  const candidates = resolved.filter(({ overflow }) => overflow !== "always");
  const { fit, withGhost, setGhost } = useBarFit({
    bar,
    overflowBelow,
    startSize,
    resolved,
    candidates,
    primaryAction: showPrimary ? primaryAction : undefined,
    buttonSize,
    variant,
  });
  // E só no cliente, com a barra já medida (o `fit` sai de `null` quando ela
  // tem caixa): o HTML do servidor e o jsdom sem layout não levam o molde.
  const showGhost = withGhost && fit !== null;
  const collapsed = fit === "collapsed";
  const overflowed = new Set(
    fit?.startsWith("fit:") && fit.length > 4 ? fit.slice(4).split("\u0000") : [],
  );
  const isInline = ({ action, overflow }: (typeof resolved)[number]) =>
    overflow === "never" || (overflow === "auto" && !collapsed && !overflowed.has(action.id));
  const inline = resolved.filter(isInline).map(({ action }) => action);
  // O menu guarda a ordem de `actions` (o `ActionMenu` leva as destrutivas ao fim).
  const overflow = resolved.filter((item) => !isInline(item)).map(({ action }) => action);
  const overflowState = collapsed ? "collapsed" : overflowed.size > 0 ? "partial" : "none";
  // Raio aninhado: dentro da barra (`lg`, 14px, com `p-1`), os botões ficam
  // com 14 − 4 = 10px (`sm`); a borda de carregamento acompanha o raio.
  const innerRounded = variant === "bar" ? "sm" : undefined;
  const looks = barLooks({
    innerRounded,
    collapsed,
    destructive: primaryAction?.destructive === true,
    classNames,
    slotProps,
  });
  const menuProps = { ...looks.menu, itemProps };
  const domOf = (action: ActionConfig) => itemProps?.(action, actionItemState(action));
  const hasActions = showPrimary || visible.length > 0;
  // Recolhida só com a primária, ela e "Mais ações" ficam na mesma linha; com
  // `never` à vista, a linha pode quebrar.
  const onlyPrimary = collapsed && inline.length === 0;
  const wrap = onlyPrimary ? "flex-nowrap" : "flex-wrap";

  useBarWarnings(resolved, primaryAction);

  if (!hasActions && !hasStart) return null;

  return (
    <div
      // Com nome, a barra é um grupo; um `role` explícito vence.
      role={props["aria-label"] || props["aria-labelledby"] ? "group" : undefined}
      {...props}
      ref={barRef}
      data-slot="action-bar"
      data-variant={variant}
      data-overflow={overflowState}
      // Na largura do contêiner: num contêiner de largura dada (página,
      // painel), a medida não depende das ações e o recolher não oscila. Num
      // contêiner do tamanho do conteúdo, a barra se vê estreita: lá, use
      // `overflowBelow={false}`. Como barra, a medida é a da área de dentro
      // (sem fio nem padding), a mesma que os botões disputam.
      className={cn(
        // `relative`: o molde de medida, absoluto, fica preso à barra.
        "relative flex w-full items-center gap-2",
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
        <ActionBarStart
          setStart={setStart}
          minHeight={buttonHeights[buttonSize].minHeight}
          variant={variant}
          className={classNames?.start}
        >
          {text !== null ? <TruncatedText text={String(text)} /> : children}
        </ActionBarStart>
      )}
      {hasActions && (
        <ActionBarActions
          hasStart={hasStart}
          collapsed={collapsed}
          onlyPrimary={onlyPrimary}
          wrap={wrap}
          inline={inline}
          overflow={overflow}
          primaryAction={showPrimary ? primaryAction : undefined}
          looks={looks}
          menuProps={menuProps}
          domOf={domOf}
        />
      )}
      {showGhost && (
        <ActionBarGhost
          setGhost={setGhost}
          candidates={candidates.map(({ action }) => action)}
          primaryAction={showPrimary ? primaryAction : undefined}
          looks={looks}
          domOf={domOf}
        />
      )}
    </div>
  );
}

/** A medida do recolher: o molde (larguras naturais) e a conta na barra. */
function useBarFit({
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
function ActionBarStart({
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
function ActionBarActions({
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
interface BarLooks {
  button: Partial<ActionButtonSlotProps>;
  primary: Partial<ActionButtonSlotProps>;
  /** A primária no molde: sem o `max-sm:flex-1` da recolhida (mede a largura natural). */
  ghostPrimary: Partial<ActionButtonSlotProps>;
  menu: Partial<ActionBarSlotProps["overflowMenu"]>;
}

function barLooks({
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
function useBarWarnings(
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
function ActionBarGhost({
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
