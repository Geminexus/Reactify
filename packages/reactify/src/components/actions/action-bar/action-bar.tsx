import {
  useCallback,
  useEffect,
  useId,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

import type { ActionButtonSlotProps } from "./action-button";
import {
  ActionBarActions,
  ActionBarGhost,
  ActionBarStart,
  barLooks,
  useBarFit,
  useBarWarnings,
} from "./action-bar-parts";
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
import { ActionDialogContext } from "../action-menu/action-dialog";
import { useActionDialog } from "../action-menu/use-action-dialog";

// As props do botão de cada ação (`slotProps.button`); sai pela peça pública.
export type { ActionButtonSlotProps };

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
  // O diálogo de uma ação (`dialog`) fica na barra, que segue montada: lê as
  // props atuais da ação e fica na árvore do app (contexto, `KitDefaults`).
  const [openDialog, dialogElement] = useActionDialog(
    primaryAction ? [primaryAction, ...actions] : actions,
  );

  // Sem nada a desenhar (a barra de seleção que some), o diálogo aberto fica
  // montado até sair, animando.
  if (!hasActions && !hasStart) return dialogElement;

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
        <ActionDialogContext.Provider value={openDialog}>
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
        </ActionDialogContext.Provider>
      )}
      {dialogElement}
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
