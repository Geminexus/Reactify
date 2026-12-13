import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";

import { matchActivePath } from "../../../lib/active-path";
import { warnOnce } from "../../../lib/dev-warning";
import { disabledReasonText } from "../../../lib/disabled-reason";
import { textOf } from "../../../lib/item-text";
import { useControllableState } from "../../../lib/use-controllable-state";

import { ScrollButton, TabTrigger } from "./tabs-parts";
import { Tabs as TabsRoot, TabsContent, TabsList, TabsTrigger } from "../../../primitives/tabs";
import { Button, type ButtonProps } from "../../actions/button/button";
import {
  ReasonTooltip,
  reasonItemClass,
  reasonItemProps,
  type ReasonTooltipProps,
} from "../../actions/button/button-parts";
import { useFormat } from "../../../lib/use-format";
import { IconSlot } from "../../../lib/icon-slot";
import { useCurrentPath } from "../../../lib/current-path";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import {
  isKitTone,
  surfaceProps,
  type KitColor,
  type KitTone,
} from "../../../foundations/vocabulary";
import {
  hasContent,
  mergeSlotProps,
  renderSlot,
  resolvePartClass,
  type ClassNames,
  type ItemDomProps,
  type Slots,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { isByBreakpoint, resolveResponsive, type Responsive } from "../../../lib/breakpoints";
import { useContainerDisplay, useResponsiveValue } from "../../../lib/use-container-display";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { useVisited } from "../../../hooks/use-visited";

export interface TabConfig {
  value: string;
  /**
   * Rótulo da aba. Aceita nó (um selo, um ícone ao lado do texto); com nó, passe
   * o `textValue`, que dá o nome acessível e entra na contagem ("Itens, 12").
   */
  label: ReactNode;
  /** O texto do `label` quando ele não é texto: nome acessível da aba. */
  textValue?: string;
  /** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */
  icon?: ReactNode;
  /**
   * Contagem ao lado do rótulo (itens, faturas); número tabular. Entra no nome
   * acessível da aba ("Itens, 12").
   */
  count?: number;
  /**
   * Aba desabilitada. Com texto, é o motivo: a aba segue focável nas setas,
   * mostra o motivo numa dica (mouse, foco e toque), é descrita como
   * "Indisponível: <motivo>" e não troca no clique nem no Enter.
   */
  disabled?: boolean | string;
  /** Painel da aba. Sem ele, a tela mostra o conteúdo por conta própria. */
  content?: ReactNode;
  /**
   * Destino da aba: ela vira link, desenhado pelo `linkRenderer` do kit, e
   * mantém o papel de aba. Com `currentPath` no `KitProvider`, a aba cujo
   * `href` casa a rota fica ativa (a de `href` mais longo; ver `exact`).
   * Desabilitada, não navega.
   */
  href?: string;
  /** Só casa a rota igual ao `href`, não as páginas dentro dele (a aba "Resumo" de `/pedidos/42`). */
  exact?: boolean;
}

/** O estado de uma aba que o `itemProps` recebe. */
export interface TabItemState {
  /** É a aba ativa. */
  active: boolean;
  /** Desabilitada (`disabled`, com ou sem motivo). */
  disabled: boolean;
}

/** As subpeças do kit que as Tabs desenham, para o `slotProps`. */
export interface TabsSlotProps {
  /** Os botões de rolar das pontas (só quando a lista estoura). */
  scrollButton: Pick<ButtonProps, "variant" | "color" | "rounded" | "className" | "classNames">;
  /** A dica do motivo da aba desabilitada. */
  tooltip: ReasonTooltipProps;
}

interface TabsOwnProps extends KitCommonProps {
  /** As abas, na ordem: `value`, rótulo, ícone e contagem opcionais, e o conteúdo do painel. */
  tabs: ReadonlyArray<TabConfig>;
  /**
   * Controlado: vence a rota. Sem `value`, vale a aba de `href` que casa o
   * `currentPath` do `KitProvider` e, senão, a escolhida (estado interno).
   */
  value?: string;
  /**
   * Aba inicial sem controlar. Aba desabilitada ou inexistente avisa em
   * desenvolvimento. Padrão: a primeira aba habilitada.
   */
  defaultValue?: string;
  /** Recebe o `value` da aba escolhida. */
  onValueChange?: (value: string) => void;
  /** `line` (padrão): fio sob a aba ativa. `pill`: abas em pílula, a ativa preenchida. */
  variant?: "line" | "pill";
  /**
   * Papel da cor da aba ativa: um tom do kit ou uma cor livre. No `pill`, a
   * pílula cheia na cor, com o texto no contraste dela; no `line`, o fio e o
   * texto na cor. `neutral` é o desenho sem cor (a pílula em papel batido com
   * fio, o fio no tom do texto). Padrão: `primary`.
   */
  color?: KitColor;
  /** As abas dividem a largura toda da lista; com estouro, cada uma volta ao tamanho do rótulo. */
  grow?: boolean;
  /**
   * Quais painéis ficam montados (escondidos) quando a aba não está ativa:
   * - `"visited"` (padrão): os já abertos ao menos uma vez. O que a pessoa
   *   digitou num painel sobrevive à troca de aba, e o painel nunca aberto
   *   não monta (nem busca dados).
   * - `true`: todos, desde o início.
   * - `false`: só o ativo; trocar de aba desmonta o anterior.
   *
   * Aba com `href` segue a rota: o painel dela desmonta ao sair, em qualquer
   * modo.
   */
  keepMounted?: boolean | "visited";
  /**
   * `horizontal` (padrão): a lista sobre os painéis. `vertical`: a lista à
   * esquerda do painel, com as setas de cima e de baixo; com o contêiner (a
   * largura da raiz) abaixo de `md` (768px), volta à horizontal, que não
   * espreme o painel. A raiz deve ocupar a largura do contêiner (bloco, o
   * padrão): dentro de um pai que a encolhe ao conteúdo (flex em linha,
   * `inline-block`), a largura dela passaria a depender da orientação.
   *
   * Aceita valor por breakpoint (`{ base: "horizontal", lg: "vertical" }`),
   * pela tela ou pelo contêiner em volta (cartão, painel); a vertical segue
   * pedindo a raiz a partir de `md`. Resolvido por JS, porque muda o
   * `aria-orientation` e as setas: no servidor vale o da `base`, e a troca
   * acontece na hidratação.
   */
  direction?: Responsive<"horizontal" | "vertical">;
  /**
   * Onde as abas ficam na lista horizontal: `start` (padrão), `center` ou
   * `end`. Sem efeito com `grow` (as abas já ocupam a largura toda; avisa em
   * desenvolvimento). Com `direction="vertical"`, só vale quando a lista cai
   * para a horizontal num contêiner estreito. Com estouro, a lista rola a
   * partir do início.
   */
  align?: "start" | "center" | "end";
  /** Nome acessível da lista de abas. */
  label: string;
  /** Classes da raiz (lista e painéis). */
  className?: string;
  /**
   * Classes por parte (`tabsParts`): `listFrame` (a moldura da faixa com os
   * botões de rolar), `list` (a faixa de abas), `tab` (cada
   * aba), `count` (a contagem), `panel` (cada painel com `content`),
   * `indicator` (o fio ou a pílula da aba ativa) e `scrollButton` (os botões
   * de rolar das pontas, só quando a lista estoura).
   * A altura da aba muda a partir de `md` (768px): para vencer, use a mesma
   * variante (`md:h-12`). Cada parte aceita texto ou função do estado
   * (`TabsClassState`): `{ tab: ({ active }) => (active ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<TabsPart, TabsClassState>;
  /**
   * Conteúdo de cada aba (`tab`): recebe `{ tab, active }` e o padrão (ícone,
   * rótulo e contagem), para embrulhá-lo, por exemplo com um selo "Novo". O
   * nome acessível segue o texto do conteúdo; com `count`, segue o rótulo e a
   * contagem. `end`: conteúdo na ponta final da faixa, dentro dela (a
   * ordem da lista ao lado das abas, um filtro): fica preso junto com a faixa
   * quando ela é `sticky` (`classNames.listFrame`) e não rola com as abas.
   * Recebe `{ value }`, a aba ativa.
   *
   * @example
   * slots={{ end: ({ value }) => value === "songs" && <SortSelect /> }}
   */
  slots?: Slots<{ tab: { tab: TabConfig; active: boolean }; end: TabsEndSlotVars }>;
  /**
   * Props de cada elemento da aba (o gatilho, ou o link com `href`): eventos,
   * `data-*`, `aria-*`, `className`, `style`. O kit vence no que ele põe
   * (`role`, `aria-selected`, `data-active`…); `className` e `style` somam e os
   * eventos encadeiam, o do kit primeiro.
   *
   * @example
   * itemProps={(tab) => ({ "data-testid": `aba-${tab.value}` })}
   */
  itemProps?: (tab: TabConfig, state: TabItemState) => ItemDomProps | undefined;
  /**
   * Props das subpeças do kit (`TabsSlotProps`): `scrollButton` e `tooltip`.
   * Aceita padrão pelo `KitDefaults` (chave `Tabs`); a instância vence.
   *
   * @example
   * <Tabs label="Seções" tabs={tabs} slotProps={{ tooltip: { side: "bottom" } }} />
   */
  slotProps?: SlotProps<TabsSlotProps>;
}

/**
 * As props das Tabs: as próprias mais as nativas da raiz (`id`, `data-*`,
 * eventos, `ref`), que chegam ao elemento raiz.
 */
export interface TabsProps
  extends TabsOwnProps, Omit<ComponentPropsWithRef<"div">, keyof TabsOwnProps | "children"> {}

/** As partes das Tabs que aceitam classe em `classNames`. */
/** O que o slot `end` das `Tabs` recebe. */
export interface TabsEndSlotVars {
  /** O `value` da aba ativa (`undefined` sem aba habilitada). */
  value: string | undefined;
}

export const tabsParts = [
  "listFrame",
  "list",
  "end",
  "tab",
  "count",
  "panel",
  "indicator",
  "scrollButton",
] as const;
export type TabsPart = (typeof tabsParts)[number];

/**
 * O estado que a função de cada parte em `classNames` recebe, com os mesmos
 * nomes dos `data-*` do Base UI (`tabsStates`): a orientação em uso (a
 * vertical cai para a horizontal num contêiner estreito) e, na `tab`, na
 * `count` e no `panel`, se a aba é a ativa e se está desabilitada. Na `list`,
 * no `indicator` e no `scrollButton`, `active` e `disabled` são sempre `false`.
 */
export interface TabsClassState {
  orientation: "horizontal" | "vertical";
  active: boolean;
  disabled: boolean;
}

/**
 * Os atributos `data-*` estáveis das Tabs (`StateAttribute`). Vêm do Base UI,
 * menos os `data-scroll-*` da lista, da medida da rolagem (`useScrollRegion`).
 */
export const tabsStates = [
  {
    part: ["root", "list", "tab", "panel"],
    attr: "data-orientation",
    values: ["horizontal", "vertical"],
    when: "A orientação em uso (`direction`; a vertical cai para a horizontal num contêiner estreito).",
  },
  {
    part: "list",
    attr: "data-variant",
    values: ["line", "pill"],
    when: "A aparência da lista (`variant`).",
  },
  {
    part: "list",
    attr: "data-scroll-start",
    when: "Há abas escondidas antes do início da lista.",
  },
  { part: "list", attr: "data-scroll-end", when: "Há abas escondidas depois do fim da lista." },
  { part: "tab", attr: "data-active", when: "A aba ativa (também `aria-selected`)." },
  { part: "tab", attr: "data-disabled", when: "Aba desabilitada (`disabled` da `TabConfig`)." },
  { part: "panel", attr: "data-hidden", when: "O painel de uma aba que não é a ativa." },
] as const satisfies readonly StateAttribute<TabsPart>[];

/** As props das Tabs que aceitam valor por breakpoint. */
export const tabsResponsiveProps = ["direction"] as const;

/**
 * Abas a partir de uma lista de configuração. Com muitas abas ou tela estreita
 * (em qualquer largura, não num breakpoint fixo), a lista rola na horizontal
 * em vez de quebrar ou espremer os rótulos: o gesto de arrastar ou rolar
 * funciona, e botões nas pontas fazem o mesmo, cada um só enquanto há abas
 * escondidas do seu lado (cada clique leva a primeira aba cortada à outra
 * ponta, e o ícone espelha em RTL). Os botões ficam fora da ordem do Tab: no
 * teclado, as setas percorrem as abas e a ativa entra na vista; o leitor de
 * tela os alcança pelo nome ("Próximas abas"). Na montagem e a cada troca, a
 * aba ativa entra na vista rolando só a lista, nunca a página.
 *
 * O painel já aberto fica montado ao trocar de aba (`keepMounted`, padrão
 * `"visited"`): o que foi digitado nele não se perde.
 *
 * @example <Tabs label="Seções do pedido" tabs={[{ value: "resumo", label: "Resumo", content: <Resumo /> }]} />
 *
 * `variant`, `keepMounted`, `direction`, `align`, `className`, `classNames` e
 * `slots` aceitam padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `Tabs`); as classes somam às da instância. `direction` aceita valor por
 * breakpoint (`tabsResponsiveProps`).
 */
export function Tabs(allProps: TabsProps) {
  const {
    tabs,
    value,
    defaultValue,
    onValueChange,
    variant = "line",
    color: colorProp,
    grow = false,
    keepMounted = "visited",
    direction: directionProp = "horizontal",
    align = "start",
    label,
    className,
    classNames,
    slots,
    itemProps,
    slotProps,
    ref,
    ...rootProps
  } = useKitDefaults("Tabs", allProps, { direction: "horizontal" });
  const { messages, icons, linkRenderer: renderLink } = useKit();
  const { formatCount } = useFormat();
  const [activeValue, setValue] = useActiveTab(tabs, value, defaultValue, onValueChange);
  const visited = useVisited(activeValue);
  // A vertical vale com a raiz a partir de `md` (o contêiner, não a tela: as
  // abas vivem em cartões e colunas): abaixo, uma coluna de abas espremeria o
  // painel. Com a raiz em bloco, a largura dela vem do pai e não da
  // orientação, então medir não oscila (num pai que a encolhe ao conteúdo,
  // isso deixa de valer: a TSDoc de `direction` pede a raiz em bloco). Antes
  // da medida vale o padrão do hook (largo). A orientação muda
  // de verdade (não só o desenho), para as setas e o `aria-orientation`
  // seguirem o que a tela mostra. Por breakpoint, o valor sai da tela ou do
  // escopo de contêiner em volta (no servidor, o da `base`), e a vertical
  // ainda pede a raiz a partir de `md`.
  const direction =
    useResponsiveValue(directionProp, { fallback: "horizontal", label: "Tabs.direction" }) ??
    "horizontal";
  useVerticalBelowMdWarning(directionProp);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const rootRef = useCallback(
    (node: HTMLDivElement | null) => {
      setRoot(node);
      assignRef(ref, node);
    },
    [ref],
  );
  const { mdAndUp } = useContainerDisplay(root);
  const vertical = direction === "vertical" && mdAndUp;
  useIgnoredAlignWarning(align, grow);
  const { listRef, regionClass, regionData, edges, scrollStep } = useTabsScroll(tabs, activeValue);

  const { listState, tabState, scrollButtonClass } = classStates(vertical, activeValue, classNames);
  const activeColor = activeTabColor(variant, colorProp ?? "primary");
  const endSlot = slots?.end;
  const end =
    endSlot === undefined ? null : renderSlot(endSlot, { value: activeValue }, () => null);

  return (
    <TabsRoot
      {...rootProps}
      ref={rootRef}
      value={activeValue}
      // A aba com motivo é focável, mas a escolha dela é recusada aqui.
      onValueChange={(next) => {
        const target = tabs.find((tab) => tab.value === next);
        if (target && disabledReasonText(target.disabled) !== undefined) return;
        setValue(String(next));
      }}
      orientation={listState.orientation}
      // `min-w-0 max-w-full`: a lista que rola não dá às Tabs a largura de
      // todas as abas; num pai flex ou numa grade, sem `min-w-0` do app, a
      // peça encolhe e a lista rola por dentro.
      className={cn("min-w-0 max-w-full", vertical && "items-start gap-6", className)}
    >
      <div
        data-slot="tabs-list-frame"
        className={cn(
          "flex min-w-0 items-center gap-1",
          vertical && "shrink-0",
          resolvePartClass(classNames?.listFrame, listState),
        )}
      >
        {edges.start && (
          <ScrollButton
            label={messages.tabsScrollPrevious}
            className={scrollButtonClass}
            slotProps={slotProps?.scrollButton}
            onClick={() => scrollStep("previous", "page")}
          >
            {icons.prev}
          </ScrollButton>
        )}
        {/* A ponta com abas escondidas esmaece (`--scroll-fade-size`, o
            esmaecimento único do kit), para a aba cortada não encostar seca no
            botão de rolar. A folga `scroll-px-(--scroll-fade-size)` acompanha o
            esmaecimento: a aba trazida à vista (e a do passo) para fora da
            faixa apagada; na primeira e na última não há esmaecimento, e a
            rolagem para no início e no fim exatos. */}
        <TabsList
          {...regionData}
          ref={listRef}
          variant={variant}
          aria-label={label}
          style={activeColor.style}
          indicatorClassName={cn(
            activeColor.indicator,
            resolvePartClass(classNames?.indicator, listState),
          )}
          className={cn(
            vertical
              ? "items-stretch"
              : [
                  regionClass,
                  "no-scrollbar min-w-0 group-data-horizontal/tabs:h-auto flex-1 overflow-x-auto overscroll-x-contain scroll-px-(--scroll-fade-size)",
                  // `safe`: com estouro, a lista começa no início em vez de
                  // cortar as primeiras abas fora do alcance da rolagem.
                  alignClasses[align],
                ],
            resolvePartClass(classNames?.list, listState),
          )}
        >
          {tabs.map((tab) => (
            <TabTrigger
              key={tab.value}
              tab={tab}
              active={tab.value === activeValue}
              grow={grow}
              slots={slots}
              itemProps={itemProps}
              tooltipProps={slotProps?.tooltip}
              className={cn(
                tab.value === activeValue && activeColor.tab,
                resolvePartClass(classNames?.tab, tabState(tab)),
              )}
              countClassName={resolvePartClass(classNames?.count, tabState(tab))}
            />
          ))}
        </TabsList>
        {edges.end && (
          <ScrollButton
            label={messages.tabsScrollNext}
            className={scrollButtonClass}
            slotProps={slotProps?.scrollButton}
            onClick={() => scrollStep("next", "page")}
          >
            {icons.next}
          </ScrollButton>
        )}
        {hasContent(end) && (
          <div
            data-slot="tabs-end"
            className={cn(
              "flex shrink-0 items-center gap-2",
              !vertical && "ms-auto ps-2",
              resolvePartClass(classNames?.end, listState),
            )}
          >
            {end}
          </div>
        )}
      </div>
      {tabs.map(
        (tab) =>
          tab.content !== undefined && (
            <TabsContent
              key={tab.value}
              value={tab.value}
              data-slot="tabs-panel"
              keepMounted={panelKeepMounted(tab, keepMounted, visited)}
              className={cn(
                vertical && "min-w-0",
                resolvePartClass(classNames?.panel, tabState(tab)),
              )}
            >
              {tab.content}
            </TabsContent>
          ),
      )}
    </TabsRoot>
  );
}

/**
 * A lista é a região que rola do mecanismo único (`useScrollRegion`): mede as
 * pontas, esmaece, dá o passo alinhado a uma aba e traz a ativa à vista. Não
 * vira parada de Tab: as abas já são focáveis e as setas do teclado as
 * percorrem.
 */
function useTabsScroll(tabs: ReadonlyArray<TabConfig>, activeValue: string | undefined) {
  const {
    regionProps: { ref: setList, className: regionClass, ...regionData },
    edges,
    overflows,
    scrollStep,
    reveal,
  } = useScrollRegion({ content: tabs, itemSelector: '[role="tab"]', focusable: false });
  const revealed = useRef(false);
  const [list, setListNode] = useState<HTMLDivElement | null>(null);
  const listRef = useCallback(
    (node: HTMLDivElement | null) => {
      setListNode(node);
      setList(node);
    },
    [setList],
  );

  // Na montagem e a cada troca (clique, teclado ou `value` de fora), a aba
  // ativa entra na vista rolando só a lista: o `scrollIntoView` rolaria a
  // página e deixaria a aba sob a `AppBar`. A primeira vez com estouro vai de
  // uma vez (`instant`), sem a lista deslizar na carga; as trocas seguem a
  // rolagem do CSS (suave, ou sem animação com movimento reduzido).
  useLayoutEffect(() => {
    const active = list?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!active) return;
    reveal(active, { instant: !revealed.current });
    if (overflows) revealed.current = true;
  }, [activeValue, list, reveal, overflows]);

  return { listRef, regionClass, regionData, edges, scrollStep };
}

/** Entrega o nó à `ref` da raiz (função ou objeto). */
function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

/**
 * O estado das classes por função, com os nomes dos `data-*` do Base UI: o da
 * lista inteira (`list`, `scrollButton`) e o de cada aba (`tab`, `count`,
 * `panel`).
 */
function classStates(
  vertical: boolean,
  activeValue: string | undefined,
  classNames: TabsProps["classNames"],
) {
  const orientation = vertical ? "vertical" : "horizontal";
  const listState: TabsClassState = { orientation, active: false, disabled: false };
  const tabState = (tab: TabConfig): TabsClassState => ({
    orientation,
    active: tab.value === activeValue,
    disabled: tab.disabled === true,
  });
  const scrollButtonClass = resolvePartClass(classNames?.scrollButton, listState);
  return { listState, tabState, scrollButtonClass };
}

/**
 * Se o painel fica montado escondido. Aba com `href` segue a rota: sair dela é
 * ir a outra página, e o painel desmonta como desmontaria na navegação.
 */
function panelKeepMounted(
  tab: TabConfig,
  keepMounted: boolean | "visited",
  visited: ReadonlySet<string>,
): boolean {
  if (tab.href !== undefined) return false;
  return keepMounted === "visited" ? visited.has(tab.value) : keepMounted;
}

/**
 * Avisa em desenvolvimento quando `align` não tem efeito (com `grow`). Na
 * vertical não avisa: o `align` vale quando a lista cai para a horizontal.
 */
function useIgnoredAlignWarning(align: NonNullable<TabsProps["align"]>, grow: boolean) {
  useEffect(() => {
    if (align === "start" || !grow) return;
    warnOnce(
      `Tabs.align: "${align}" não tem efeito com grow (as abas já ocupam a largura toda). Tire o align ou o grow.`,
    );
  }, [align, grow]);
}

/**
 * Avisa em desenvolvimento quando a `direction` por breakpoint pede a vertical
 * só abaixo de `md`: ali a raiz nunca chega a `md`, e as abas ficam sempre na
 * horizontal, em silêncio.
 */
function useVerticalBelowMdWarning(direction: NonNullable<TabsProps["direction"]>) {
  const { mobileBreakpoint } = useKit().display;
  const options = { mobileBreakpoint, fallback: "horizontal" as const };
  const asksVertical = isByBreakpoint(direction) && Object.values(direction).includes("vertical");
  const verticalFromMd =
    asksVertical &&
    (["md", "lg", "xl"] as const).some(
      (name) => resolveResponsive(direction, name, options) === "vertical",
    );
  const silent = asksVertical && !verticalFromMd;
  useEffect(() => {
    if (!silent) return;
    warnOnce(
      "Tabs.direction: a vertical só vale com a raiz a partir de `md` (768px), e este valor só a pede abaixo disso; as abas ficam na horizontal. Peça a vertical em `md`, `lg` ou `xl`.",
    );
  }, [silent]);
}

const alignClasses = {
  start: "justify-start",
  center: "justify-center-safe",
  end: "justify-end-safe",
} as const;

/**
 * A aba ativa, nesta ordem: `value` controlado; a aba de `href` que casa o
 * `currentPath` do provider; o estado interno (`defaultValue` se é uma aba
 * habilitada, senão a primeira habilitada).
 */
function useActiveTab(
  tabs: ReadonlyArray<TabConfig>,
  value: string | undefined,
  defaultValue: string | undefined,
  onValueChange: ((value: string) => void) | undefined,
): [string | undefined, (next: string) => void] {
  const currentPath = useCurrentPath();
  const defaultIsUsable =
    defaultValue !== undefined && tabs.some((tab) => tab.value === defaultValue && !tab.disabled);
  const [stateValue, setValue] = useControllableState<string | undefined>({
    value,
    defaultValue: defaultIsUsable ? defaultValue : tabs.find((tab) => !tab.disabled)?.value,
    onChange: (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
    name: "Tabs.value",
  });
  useEffect(() => {
    if (defaultValue !== undefined && !defaultIsUsable) {
      warnOnce(
        `Tabs.defaultValue: "${defaultValue}" não é uma aba habilitada; a primeira aba habilitada fica ativa.`,
      );
    }
  }, [defaultValue, defaultIsUsable]);

  const routeValue =
    value === undefined && currentPath !== undefined
      ? matchActivePath(
          tabs.flatMap((tab) =>
            tab.href === undefined
              ? []
              : [
                  {
                    id: tab.value,
                    href: tab.href,
                    exact: tab.exact,
                    disabled: Boolean(tab.disabled),
                  },
                ],
          ),
          currentPath,
        )
      : undefined;
  const displayed = routeValue ?? stateValue;
  // Compara com a aba exibida, não com o estado interno: com a rota numa aba,
  // o interno pode seguir na primeira, e clicar nela precisa avisar.
  const select = (next: string) => {
    if (next === displayed) return;
    if (next === stateValue) onValueChange?.(next);
    else setValue(next);
  };
  return [displayed, select];
}

// O texto da aba ativa por tom, sob `data-active:` (a variante do primitivo,
// `data-active:text-foreground`, só perde para a mesma variante). Classes por
// extenso para o Tailwind. `pill`: o contraste da pílula cheia; `line`: o tom.
const activeTabText: Record<"pill" | "line", Record<Exclude<KitTone, "neutral">, string>> = {
  pill: {
    primary: "data-active:text-primary-foreground",
    info: "data-active:text-state-info-solid-foreground",
    progress: "data-active:text-state-progress-solid-foreground",
    success: "data-active:text-state-success-solid-foreground",
    warning: "data-active:text-state-warning-solid-foreground",
    danger: "data-active:text-state-danger-solid-foreground",
    destructive: "data-active:text-destructive-foreground",
  },
  line: {
    primary: "data-active:text-primary-outline",
    info: "data-active:text-state-info-foreground",
    progress: "data-active:text-state-progress-foreground",
    success: "data-active:text-state-success-foreground",
    warning: "data-active:text-state-warning-foreground",
    danger: "data-active:text-state-danger-foreground",
    destructive: "data-active:text-destructive",
  },
};

// A cor livre: o preto ou o branco pela luminância da cor (a regra do `flat`
// de cor livre do vocabulário), ou a própria cor no fio.
const freeActiveTabText: Record<"pill" | "line", string> = {
  pill: "data-active:text-[color:color(from_var(--kit-color)_xyz-d65_calc(0.9505*clamp(0,(0.179_-_y)*999,1))_clamp(0,(0.179_-_y)*999,1)_calc(1.089*clamp(0,(0.179_-_y)*999,1)))]",
  line: "data-active:text-(--kit-color)",
};

// O indicador por tom, sob a mesma variante do primitivo (o `bg-accent` da
// pílula e o `bg-foreground` do fio só perdem para ela). Classes por extenso.
const PILL = "group-data-[variant=pill]/tabs-list:ring-0";
const activeIndicator: Record<"pill" | "line", Record<Exclude<KitTone, "neutral">, string>> = {
  pill: {
    primary: `${PILL} group-data-[variant=pill]/tabs-list:bg-primary`,
    info: `${PILL} group-data-[variant=pill]/tabs-list:bg-state-info-solid`,
    progress: `${PILL} group-data-[variant=pill]/tabs-list:bg-state-progress-solid`,
    success: `${PILL} group-data-[variant=pill]/tabs-list:bg-state-success-solid`,
    warning: `${PILL} group-data-[variant=pill]/tabs-list:bg-state-warning-solid`,
    danger: `${PILL} group-data-[variant=pill]/tabs-list:bg-state-danger-solid`,
    destructive: `${PILL} group-data-[variant=pill]/tabs-list:bg-destructive`,
  },
  line: {
    primary: "group-data-[variant=line]/tabs-list:bg-primary",
    info: "group-data-[variant=line]/tabs-list:bg-state-info-solid",
    progress: "group-data-[variant=line]/tabs-list:bg-state-progress-solid",
    success: "group-data-[variant=line]/tabs-list:bg-state-success-solid",
    warning: "group-data-[variant=line]/tabs-list:bg-state-warning-solid",
    danger: "group-data-[variant=line]/tabs-list:bg-state-danger-solid",
    destructive: "group-data-[variant=line]/tabs-list:bg-destructive",
  },
};
const freeActiveIndicator: Record<"pill" | "line", string> = {
  pill: `${PILL} group-data-[variant=pill]/tabs-list:bg-(--kit-color)`,
  line: "group-data-[variant=line]/tabs-list:bg-(--kit-color)",
};

// A cor da aba ativa: a classe do indicador, a do texto da aba ativa e a
// variável da cor livre (no `style` da lista). `neutral` é o desenho sem cor.
function activeTabColor(
  variant: "line" | "pill",
  color: KitColor,
): { indicator?: string; tab?: string; style?: CSSProperties } {
  if (color === "neutral") return {};
  // Na pílula cheia, a contagem segue o texto da aba (o cinza dela some na cor).
  const count = variant === "pill" ? "[&_[data-slot=tabs-count]]:text-inherit" : undefined;
  if (isKitTone(color)) {
    return {
      indicator: activeIndicator[variant][color],
      tab: cn(activeTabText[variant][color], count),
    };
  }
  // A cor livre: a mesma checagem do vocabulário (aviso em dev) e a variável.
  const { style } = surfaceProps("flat", color, { interactive: false });
  return {
    indicator: freeActiveIndicator[variant],
    tab: cn(freeActiveTabText[variant], count),
    style,
  };
}
