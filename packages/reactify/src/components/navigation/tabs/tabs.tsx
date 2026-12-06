import { useEffect, useRef, useState, type ReactNode } from "react";

import { matchActivePath } from "../../../lib/active-path";
import { warnOnce } from "../../../lib/dev-warning";
import { useControllableState } from "../../../lib/use-controllable-state";

import { Tabs as TabsRoot, TabsContent, TabsList, TabsTrigger } from "../../../primitives/tabs";
import { Button } from "../../actions/button/button";
import { useFormat } from "../../../lib/use-format";
import { IconSlot } from "../../../lib/icon-slot";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import {
  renderSlot,
  resolvePartClass,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { isByBreakpoint, resolveResponsive, type Responsive } from "../../../lib/breakpoints";
import { useContainerDisplay, useResponsiveValue } from "../../../lib/use-container-display";
import { useOverflowEdges } from "../../../hooks/use-overflow-edges";
import { useVisited } from "../../../hooks/use-visited";

export interface TabConfig {
  value: string;
  label: string;
  /** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */
  icon?: ReactNode;
  /**
   * Contagem ao lado do rótulo (itens, faturas); número tabular. Entra no nome
   * acessível da aba ("Itens, 12").
   */
  count?: number;
  disabled?: boolean;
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

export interface TabsProps extends KitCommonProps {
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
   * Classes por parte (`tabsParts`): `list` (a faixa de abas), `tab` (cada
   * aba), `count` (a contagem), `panel` (cada painel com `content`) e
   * `scrollButton` (os botões de rolar das pontas, só quando a lista estoura).
   * A altura da aba muda a partir de `md` (768px): para vencer, use a mesma
   * variante (`md:h-12`). Cada parte aceita texto ou função do estado
   * (`TabsClassState`): `{ tab: ({ active }) => (active ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<TabsPart, TabsClassState>;
  /**
   * Conteúdo de cada aba (`tab`): recebe `{ tab, active }` e o padrão (ícone,
   * rótulo e contagem), para embrulhá-lo, por exemplo com um selo "Novo". O
   * nome acessível segue o texto do conteúdo; com `count`, segue o rótulo e a
   * contagem.
   */
  slots?: Slots<{ tab: { tab: TabConfig; active: boolean } }>;
}

/** As partes das Tabs que aceitam classe em `classNames`. */
export const tabsParts = ["list", "tab", "count", "panel", "scrollButton"] as const;
export type TabsPart = (typeof tabsParts)[number];

/**
 * O estado que a função de cada parte em `classNames` recebe, com os mesmos
 * nomes dos `data-*` do Base UI (`tabsStates`): a orientação em uso (a
 * vertical cai para a horizontal num contêiner estreito) e, na `tab`, na
 * `count` e no `panel`, se a aba é a ativa e se está desabilitada. Na `list`
 * e no `scrollButton`, `active` e `disabled` são sempre `false`.
 */
export interface TabsClassState {
  orientation: "horizontal" | "vertical";
  active: boolean;
  disabled: boolean;
}

/**
 * Os atributos `data-*` estáveis das Tabs (`StateAttribute`). Todos vêm do
 * Base UI.
 */
export const tabsStates = [
  {
    part: ["root", "list", "tab", "panel"],
    attr: "data-orientation",
    values: ["horizontal", "vertical"],
    when: "A orientação em uso (`direction`; a vertical cai para a horizontal num contêiner estreito).",
  },
  { part: "tab", attr: "data-active", when: "A aba ativa (também `aria-selected`)." },
  { part: "tab", attr: "data-disabled", when: "Aba desabilitada (`disabled` da `TabConfig`)." },
  { part: "panel", attr: "data-hidden", when: "O painel de uma aba que não é a ativa." },
] as const satisfies readonly StateAttribute<TabsPart>[];

/** As props das Tabs que aceitam valor por breakpoint. */
export const tabsResponsiveProps = ["direction"] as const;

/** Quanto da largura visível cada clique nos botões rola. */
const SCROLL_STEP_RATIO = 0.8;

/**
 * Abas a partir de uma lista de configuração. Com muitas abas ou tela estreita
 * (em qualquer largura, não num breakpoint fixo), a lista rola na horizontal
 * em vez de quebrar ou espremer os rótulos: o gesto de arrastar ou rolar
 * funciona, e botões nas pontas fazem o mesmo, cada um só enquanto há abas
 * escondidas do seu lado. Os botões ficam fora da ordem do Tab: no teclado, as
 * setas percorrem as abas e a ativa entra na vista; o leitor de tela os alcança
 * pelo nome ("Próximas abas"). Trocar de aba traz a ativa para a vista rolando só a
 * lista, sem mover a página enquanto a lista está à vista (fora dela, o
 * `block: "nearest"` rola a página o mínimo para mostrá-la).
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
    grow = false,
    keepMounted = "visited",
    direction: directionProp = "horizontal",
    align = "start",
    label,
    className,
    classNames,
    slots,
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
  const { mdAndUp } = useContainerDisplay(root);
  const vertical = direction === "vertical" && mdAndUp;
  useIgnoredAlignWarning(align, grow);
  const [list, setList] = useState<HTMLDivElement | null>(null);
  const { edges, measure } = useOverflowEdges(list, tabs);

  // Na montagem a aba ativa fica onde está: rolar ali puxaria a página até as
  // abas. Depois, cada troca (clique, teclado ou `value` de fora) a traz para
  // a vista; `nearest` não rola nada que já esteja visível.
  const previousValue = useRef(activeValue);
  useEffect(() => {
    if (previousValue.current === activeValue) return;
    previousValue.current = activeValue;
    list
      ?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
      ?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [activeValue, list]);

  const { listState, tabState, scrollButtonClass } = classStates(vertical, activeValue, classNames);

  const scrollByStep = (direction: 1 | -1) => {
    if (!list) return;
    list.scrollBy({ left: direction * list.clientWidth * SCROLL_STEP_RATIO });
  };

  return (
    <TabsRoot
      ref={setRoot}
      value={activeValue}
      onValueChange={(next) => setValue(String(next))}
      orientation={listState.orientation}
      // `min-w-0 max-w-full`: a lista que rola não dá às Tabs a largura de
      // todas as abas; num pai flex ou numa grade, sem `min-w-0` do app, a
      // peça encolhe e a lista rola por dentro.
      className={cn("min-w-0 max-w-full", vertical && "items-start gap-6", className)}
    >
      <div className={cn("flex min-w-0 items-center gap-1", vertical && "shrink-0")}>
        {edges.start && (
          <ScrollButton
            label={messages.tabsScrollPrevious}
            className={scrollButtonClass}
            onClick={() => scrollByStep(-1)}
          >
            {icons.prev}
          </ScrollButton>
        )}
        {/* A ponta com abas escondidas esmaece em 24px (`--spacing(6)`), para a
            aba cortada não encostar seca no botão de rolar. O `scroll-px-6`
            acompanha o esmaecimento: a aba trazida para a vista para fora da
            faixa apagada; na primeira e na última não há esmaecimento, e a
            rolagem para no início e no fim exatos. */}
        <TabsList
          ref={setList}
          variant={variant}
          aria-label={label}
          onScroll={measure}
          className={cn(
            vertical
              ? "items-stretch"
              : [
                  "no-scrollbar min-w-0 group-data-horizontal/tabs:h-auto flex-1 overflow-x-auto overscroll-x-contain scroll-px-6",
                  "[--fade-end:0px] [--fade-start:0px] [mask-image:linear-gradient(to_right,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)]",
                  // `safe`: com estouro, a lista começa no início em vez de
                  // cortar as primeiras abas fora do alcance da rolagem.
                  alignClasses[align],
                  edges.start && "[--fade-start:--spacing(6)]",
                  edges.end && "[--fade-end:--spacing(6)]",
                ],
            resolvePartClass(classNames?.list, listState),
          )}
        >
          {tabs.map((tab) => {
            const count = tab.count === undefined ? undefined : formatCount(tab.count);
            // Aba desabilitada com `href` volta ao botão: não navega.
            const link = tab.disabled ? undefined : tab.href;
            return (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                disabled={tab.disabled}
                // Com `href`, o gatilho é o link do app (`linkRenderer`), que
                // mantém o `role="tab"` e os ouvintes do Base UI. O link não é
                // botão nativo: o Base UI cuida do Espaço e não acusa erro.
                nativeButton={!link}
                render={
                  link
                    ? (triggerProps) =>
                        // As props do Base UI (ref, role, ouvintes, `aria-*`)
                        // são as de um elemento HTML; o cast duplo só ajusta
                        // o tipo, que o Base UI declara como `HTMLProps`
                        // genérico, ao `LinkRenderProps` (sem `ref`).
                        renderLink(
                          link,
                          triggerProps.children,
                          triggerProps as unknown as LinkRenderProps,
                        )
                    : undefined
                }
                // Com contagem, o nome diz os dois com pausa ("Itens, 12"): o
                // texto colado do rótulo e do número sairia "Itens12".
                aria-label={
                  count === undefined ? undefined : messages.tabWithCount(tab.label, count)
                }
                className={cn(
                  "h-11 px-3 text-ui md:h-9",
                  grow ? "flex-1" : "flex-none",
                  resolvePartClass(classNames?.tab, tabState(tab)),
                )}
              >
                {renderSlot(slots?.tab, { tab, active: tab.value === activeValue }, () => (
                  <TabLabel
                    tab={tab}
                    count={count}
                    countClassName={resolvePartClass(classNames?.count, tabState(tab))}
                  />
                ))}
              </TabsTrigger>
            );
          })}
        </TabsList>
        {edges.end && (
          <ScrollButton
            label={messages.tabsScrollNext}
            className={scrollButtonClass}
            onClick={() => scrollByStep(1)}
          >
            {icons.next}
          </ScrollButton>
        )}
      </div>
      {tabs.map(
        (tab) =>
          tab.content !== undefined && (
            <TabsContent
              key={tab.value}
              value={tab.value}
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

/** O conteúdo padrão da aba: ícone, rótulo e contagem já formatada. */
function TabLabel({
  tab,
  count,
  countClassName,
}: {
  tab: TabConfig;
  count: string | undefined;
  countClassName?: string;
}) {
  return (
    <>
      {tab.icon && <IconSlot>{tab.icon}</IconSlot>}
      {tab.label}
      {/* O espaço não aparece (some entre itens flex), mas separa as
          palavras do texto visível: sem ele o texto seria "Itens12",
          fora do nome acessível, e quem aciona por voz não acha a aba. */}
      {count !== undefined && " "}
      {count !== undefined && (
        <span className={cn("text-meta tabular-nums text-muted-foreground", countClassName)}>
          {count}
        </span>
      )}
    </>
  );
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
  const { currentPath } = useKit();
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
              : [{ id: tab.value, href: tab.href, exact: tab.exact, disabled: tab.disabled }],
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

/**
 * Botão de rolar de uma ponta. Fica fora da ordem do Tab: no teclado, as setas
 * já percorrem as abas e a ativa entra na vista; e o botão some ao chegar à
 * ponta, o que derrubaria o foco.
 */
function ScrollButton({
  label,
  className,
  onClick,
  children,
}: {
  label: string;
  className?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      variant="text"
      color="neutral"
      size="icon"
      aria-label={label}
      tabIndex={-1}
      className={cn("shrink-0", className)}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
