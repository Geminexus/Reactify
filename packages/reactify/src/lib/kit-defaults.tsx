import { useContext, useMemo, type ReactNode } from "react";

import { composeMobile, isByBreakpoint, type Responsive } from "./breakpoints";
import { mergeSlotProps, type ClassNames, type SlotProps } from "./customization";
import { warnOnce } from "./dev-warning";
import {
  instanceClassNames,
  ownValues,
  resolveClassName,
  resolveClassNames,
} from "./kit-defaults-classes";
import { KitDefaultsContext, useResolvedHide } from "./kit-defaults-context";
// Ciclo de import com o `kit-provider` (que monta o `KitDefaults`), pelo
// `useKit` e pelo `useHideClass` do `hide`: só em tempo de render, quando os
// módulos já carregaram.
import { useKit } from "./kit-provider";
import type { HideValue } from "./responsive-classes";
import { cn } from "./utils";
import type {
  GlobalAccess,
  KitCommonProps,
  KitComponentWithoutHide,
  ValueKeys,
} from "./kit-defaults-rules";
import type {
  CustomizationKey,
  KitComponentDefaults,
  KitComponentName,
  VocabularyDefaults,
} from "./kit-defaults-types";

export type { ContainerScopeProps, KitCommonProps } from "./kit-defaults-rules";
export type {
  CustomizationKey,
  KitComponentDefaults,
  KitComponentName,
  VocabularyDefaults,
} from "./kit-defaults-types";

/**
 * Padrões de props do kit: `global` para o vocabulário comum e uma chave por
 * componente. Chave de componente desconhecida, ou prop que a chave do
 * componente não lista em `KitComponentDefaults`, não compila.
 *
 * Precedência das props de valor (vocabulário e configuráveis), da que vence
 * para a que perde: a prop escrita no uso; o `KitDefaults` mais interno; os
 * externos; os `defaults` do `KitProvider`; o padrão do próprio componente.
 * Em cada nível, a chave do componente vence a `global`. Valor `undefined`
 * (na prop ou aqui) conta como não passado.
 *
 * `className` e cada parte de `classNames` não substituem: somam pelo `cn`
 * do kit, dos `defaults` do `KitProvider` para dentro e por último a
 * instância. No conflito (`p-2` e `p-6`), vence o nível mais interno. Na peça
 * que declara estado nas classes (`ClassNames<P, S>`), cada parte aceita aqui
 * também uma função do estado, como na instância; a soma avalia cada nível
 * com o estado. Valor por breakpoint numa prop vai como veio (`Stack: {
 * gap: { base: "sm", md: "lg" } }`), e a peça o resolve; na `global`, a prop que a
 * peça só aceita em parte recebe o objeto só se todo valor dele couber. Os
 * `slots` substituem parte a parte, como as props de valor: vence o nível mais
 * específico que define a parte (`undefined` conta como não passado; `null`
 * é "sem conteúdo" e vence). Os `slotProps` somam subpeça a subpeça, pelas
 * regras do `mergeSlotProps` (a instância por último). A `global` não leva classes, slots nem `slotProps`.
 */
export type KitDefaults = {
  global?: Partial<VocabularyDefaults>;
} & {
  [C in KitComponentName]?: Partial<KitComponentDefaults[C]> &
    (C extends KitComponentWithoutHide ? unknown : KitCommonProps);
};

const valueKeys: ValueKeys = {
  ActionBar: { variant: false, overflowBelow: false },
  ActionMenu: { rounded: true },
  Alert: {
    variant: ["tonal", "outlined", "flat", "solo"],
    color: false,
    density: true,
    rounded: true,
    border: false,
    closable: false,
  },
  AppBar: { variant: false, menuButton: false, mobileMenu: false },
  Calendar: { size: false, fullWidth: false, numberOfMonths: false, showOutsideDays: false },
  Banner: {
    color: false,
    variant: ["flat", "tonal"],
    align: false,
    sticky: false,
    closable: false,
  },
  AppShell: {
    variant: false,
    layout: false,
    mobileBreakpoint: false,
    scroll: false,
    restoreScroll: false,
  },
  AutocompleteField: {},
  Avatar: {
    size: false,
    color: false,
    variant: false,
    ring: false,
    rounded: false,
    fallback: false,
  },
  AvatarGroup: { max: false, size: false },
  BottomNav: { more: false, activeIcon: false },
  Breadcrumbs: { maxItems: false },
  Button: {
    variant: true,
    color: false,
    rounded: true,
    size: false,
    block: false,
    feedback: false,
    disabled: false,
  },
  // O estilo e o raio do grupo não vêm da `global`: sem eles, cada botão já
  // segue a própria `global`.
  ButtonGroup: {
    variant: false,
    color: false,
    size: false,
    rounded: false,
    orientation: false,
    block: false,
  },
  SplitButton: { variant: false, color: false, size: false, rounded: false },
  Fab: { color: false, size: false, position: false, extended: false, backdrop: false },
  Spinner: { size: false, color: false },
  LoadingOverlay: { delay: false, backdrop: false },
  ButtonToggle: {
    variant: ["outlined", "tonal", "solo", "text"],
    color: false,
    rounded: true,
    density: true,
  },
  Card: {
    variant: ["outlined", "flat", "tonal", "solo", "plain"],
    align: false,
    density: true,
    layout: false,
    defaults: false,
  },
  CheckboxField: {},
  Chip: {
    variant: ["flat", "tonal", "outlined", "text"],
    color: false,
    density: true,
    size: false,
  },
  ChipGroup: {
    variant: true,
    color: false,
    density: true,
    size: false,
    filter: false,
    wrap: false,
  },
  CodeBlock: { theme: false },
  Collection: { pageSize: false },
  CommandPalette: { closeOnSelect: false },
  Confirmation: {},
  ContextMenu: {},
  Container: { width: false, gutters: false },
  DataTable: {
    density: true,
    cardBelow: false,
    skeletonRows: false,
    divider: false,
    pageSizeOptions: false,
    pagination: false,
    scrollToTopOnPageChange: false,
    loadAhead: false,
    loadMoreSkeleton: false,
    stickyHeader: false,
    empty: false,
    errorMessage: false,
  },
  DateField: {},
  DescriptionList: { layout: false, columns: false, density: true },
  Dialog: { size: false, mobile: false, fullscreen: false, closable: false },
  Drawer: {
    mode: false,
    expandOnHover: false,
    submenu: false,
    swipeToOpen: false,
    activeIcon: false,
    itemRounded: false,
    closable: false,
    backdrop: false,
  },
  EmptyState: { frame: false, headingLevel: false },
  ErrorPage: { homeHref: false, code: false, fill: false, headingLevel: false },
  Field: {
    variant: ["outlined", "solo"],
    density: true,
    rounded: true,
    requiredMark: false,
    clearable: false,
    labelPlacement: false,
  },
  FileField: {},
  FormBuilder: { validateOn: false },
  FormDialog: { confirmOnClose: false, size: false, validateOn: false },
  TransferList: { searchable: false, reorderable: false, titles: false, emptyText: false },
  Haptics: { enabled: false, patterns: false },
  Highlight: {},
  Image: { aspect: false, fit: false, rounded: false, fallback: false, fallbackColor: false },
  ImageCompare: { aspect: false, rounded: false, orientation: false },
  Lightbox: { loop: false, zoomable: false, maxZoom: false, thumbnails: false },
  List: {
    density: true,
    columns: false,
    empty: false,
    mediaSize: false,
    mediaFrame: false,
    animate: false,
    loadAhead: false,
    loadMoreSkeleton: false,
  },
  ListItem: { density: true, metaLayout: false },
  Markdown: { externalLinks: false },
  Metric: { layout: false, size: false, animate: false, chevron: false },
  NavList: { submenu: false, activeIcon: false, itemRounded: false },
  OtpField: {},
  Page: {
    headerVariant: false,
    divider: false,
    width: false,
    actionsPlacement: false,
    breadcrumbsPlacement: false,
  },
  Pagination: {
    layout: false,
    siblings: false,
    boundaries: false,
    showEdges: false,
    density: true,
    rounded: true,
  },
  Popover: { offset: false },
  Progress: { type: false, size: false, color: false },
  Meter: { type: false, size: false, color: false },
  QueryState: {
    empty: false,
    emptyFiltered: false,
    refreshing: false,
    error: false,
    errorMessage: false,
    frame: false,
    headingLevel: false,
  },
  RadioField: { layout: false, indicatorPlacement: false },
  Row: { gap: false },
  Col: {},
  SaveBar: { placement: false, persistent: false, warnOnUnload: false },
  ScrollRow: {
    arrows: false,
    swipe: false,
    step: false,
    snap: false,
    centerActive: false,
    gap: false,
    itemWidth: false,
  },
  ScrollIndex: { layout: false, hideDelay: false, dragDelay: false },
  SearchField: { debounce: false },
  CascadeField: {},
  SelectField: { maxLabels: false },
  TreeSelectField: { maxLabels: false },
  Skeleton: { density: true, cardBelow: false, animation: false },
  SliderField: {},
  SplitLayout: { asideWidth: false, asideSide: false, stackBelow: false, stickyOffset: false },
  Stack: { gap: false },
  Stepper: { layout: false, clickable: false, actions: false, keepMounted: false },
  SwitchField: {},
  TagsField: {},
  MentionsField: {},
  ColorField: {},
  TimeField: {},
  MonthField: {},
  YearField: {},
  WeekField: {},
  DateTimeField: {},
  TableFilters: { collapse: false, fieldColumns: false },
  Menubar: { collapsed: false },
  Tabs: { variant: false, color: false, keepMounted: false, direction: false, align: false },
  Timing: { debounce: false, success: false },
  Toast: { headingLevel: false, actionPlacement: false },
  Tooltip: { delay: false, align: false },
  Tour: { padding: false, interactive: false },
  TruncatedText: {},
  ExpandableText: { lines: false },
  Collapsible: { block: false, chevron: false, keepMounted: false },
  ScrollArea: { fade: false, scrollbar: false },
  Table: { density: true, striped: false, dividers: false, stickyHeader: false },
  Accordion: {
    variant: false,
    separated: false,
    density: true,
    chevron: false,
    headingLevel: false,
    keepMounted: false,
  },
  Kbd: { size: false, separator: false },
  QrCode: { size: false, level: false, margin: false },
  Text: { size: false, color: false, wrap: false },
  Heading: { color: false, wrap: false },
  Link: { color: false, underline: false, newTab: false, externalIcon: false },
  Divider: { labelPosition: false, line: false, spacing: false, decorative: false },
  CopyButton: { variant: false, color: false, size: false, timeout: false },
  ThemeToggle: { mode: false, transition: false, variant: false, color: false },
  StatusDot: { color: false, size: false },
  Person: { size: false, layout: false, color: false },
  UserMenu: { trigger: false, size: false, color: false },
  Badge: {
    color: false,
    variant: false,
    size: false,
    max: false,
    showZero: false,
    placement: false,
    overlap: false,
  },
  Rating: { max: false, size: false, color: false },
  Carousel: {
    slidesPerView: false,
    step: false,
    gap: false,
    align: false,
    loop: false,
    autoplay: false,
    arrows: false,
    indicators: false,
    orientation: false,
    transition: false,
    thumbnailsPosition: false,
  },
  Kanban: { readonly: false, headingLevel: false },
  TreeView: {
    expandOn: false,
    guides: false,
    density: ["compact", "default", "comfortable"],
  },
  Timeline: {
    color: false,
    size: false,
    density: ["compact", "default", "comfortable"],
    headingLevel: false,
  },
  Hero: { layout: false, backdrop: false, width: false, headingLevel: false },
  CallToAction: {
    layout: false,
    variant: false,
    color: false,
    backdrop: false,
    width: false,
    headingLevel: false,
  },
  Footer: { layout: false, tone: false, width: false, headingLevel: false },
  AuthLayout: {
    variant: false,
    size: false,
    align: false,
    backdrop: false,
    headingLevel: false,
    asidePosition: false,
    asideHide: false,
  },
  Feature: { layout: false, color: false, centered: false, headingLevel: false },
  Faq: {
    layout: false,
    variant: false,
    searchable: false,
    anchors: false,
    anchorPrefix: false,
    headingLevel: false,
  },
  Stats: {
    columns: false,
    variant: false,
    dividers: false,
    align: false,
    size: false,
    animate: false,
  },
  PricingCard: { headingLevel: false },
  PricingComparison: { stickyHeader: false },
  Testimonial: { variant: false, size: false },
  Marquee: {
    duration: false,
    direction: false,
    pauseOnHover: false,
    fade: false,
    align: false,
    gap: false,
  },
  Grid: { minItemWidth: false, maxColumns: false, gap: false, fit: false, reveal: false },
  Section: { align: false, tone: false, spacing: false, width: false, headingLevel: false },
  Reveal: { effect: false, delay: false, stagger: false, once: false, threshold: false },
  Sparkline: {
    type: false,
    color: false,
    smooth: false,
    height: false,
    showLast: false,
    animate: false,
  },
  BarChart: {
    direction: false,
    stacked: false,
    valueLabels: false,
    height: false,
    grid: false,
    legend: false,
    tickFormat: false,
    animate: false,
  },
  LineChart: {
    type: false,
    smooth: false,
    dots: false,
    height: false,
    grid: false,
    legend: false,
    tickFormat: false,
    animate: false,
  },
  DonutChart: {
    type: false,
    size: false,
    thickness: false,
    legend: false,
    legendValues: false,
    animate: false,
  },
  Countdown: {
    units: false,
    layout: false,
    size: false,
    variant: ["flat", "tonal", "outlined", "plain"],
    color: false,
    length: false,
    announce: false,
  },
  Chat: { variant: ["tonal", "plain"], markdown: false, attachments: false },
  CountUp: { format: false, duration: false, animate: false },
  RelativeTime: {
    length: false,
    format: false,
    absoluteAfter: false,
    interval: false,
    tooltip: false,
  },
};

export interface KitDefaultsProps {
  /**
   * Padrões desta subárvore, por cima dos de fora (ver `KitDefaults`, o tipo).
   * Passe um objeto estável (constante de módulo ou `useMemo`): um objeto
   * novo a cada render redesenha todo componente da subárvore que lê padrões.
   */
  value: KitDefaults;
  children: ReactNode;
}

/**
 * Padrões de props para uma subárvore: uma seção de botões tonais, um
 * formulário todo compacto. Aninha: cada `KitDefaults` vale por cima do de
 * fora, prop a prop (`global` com `global`, `Button` com `Button`); o que ele
 * não diz continua vindo de fora. As props de valor e os `slots` do nível
 * interno substituem os de fora; os `slotProps` somam subpeça a subpeça, pelas
 * regras do `mergeSlotProps`; `className` e `classNames` somam às de fora
 * (`Card: { classNames: { title: "…" } }` aqui e no `KitProvider` dão as
 * duas classes ao título), e a instância soma por último.
 */
export function KitDefaults({ value, children }: KitDefaultsProps) {
  const parent = useContext(KitDefaultsContext);
  const levels = useMemo(() => [...parent, value], [parent, value]);
  return <KitDefaultsContext.Provider value={levels}>{children}</KitDefaultsContext.Provider>;
}

/**
 * As props do componente com os padrões em vigor nas que não vieram: a prop
 * ausente (ou `undefined`) recebe o valor do `KitDefaults` mais interno que o
 * defina, e assim para fora até os `defaults` do `KitProvider`; em cada
 * nível, a chave do componente antes da `global`. O que nenhum nível define
 * fica `undefined`, e o componente aplica o próprio padrão.
 *
 * A prop que veio vence inteira (valor simples ou por breakpoint), com uma
 * exceção: `{ mobile: v }` vale `v` abaixo do breakpoint de celular e, dele
 * para cima, o padrão em vigor (o do `KitDefaults`, resolvido por breakpoint;
 * onde ele não tem valor, o da peça, em `pieceDefaults`), pelo `composeMobile`.
 * Toda peça com chave que aceita breakpoint passa `pieceDefaults` com o padrão
 * dela nessa chave: sem ele, um padrão como `{ lg: x }` não tem valor no
 * breakpoint de celular, e o `{ mobile: v }` da instância fica como veio (o
 * padrão do `KitDefaults` se perde, sem aviso).
 *
 * `className` e cada parte de `classNames` saem da soma pelo `cn` do kit,
 * de fora para dentro e por último a instância; parte `undefined` num nível
 * não apaga as dos outros. Cada parte de `slots` vem da instância ou, sem ela,
 * do nível mais interno que a define (`null` conta como definido). Os
 * `slotProps` somam subpeça a subpeça, pelas regras do `mergeSlotProps`, de
 * fora para dentro e por último a instância.
 *
 * Só as props de valor, as classes e os slots do componente são resolvidos; o resto
 * passa como veio. As props precisam aceitar os tipos de
 * `KitComponentDefaults[C]`: componente cujas props divergem do tipo da chave
 * não compila.
 *
 * `hide` (da instância ou, sem ela, do nível mais interno que o define) vira a
 * classe do `hideClass`, pelo escopo de breakpoint (`ResponsiveScopeProvider`)
 * e o `display.mobileBreakpoint` em vigor, somada por último ao `className`;
 * a prop `hide` sai das props devolvidas e não chega ao DOM.
 *
 * @param component A chave do componente em `KitComponentDefaults` (`"Button"`).
 * @param props As props da instância.
 * @param pieceDefaults O padrão da peça por chave (`{ size: "md" }`), o que vale
 *   acima do breakpoint de celular no `{ mobile: v }` onde o `KitDefaults` não
 *   tem valor. Obrigatório na prática para toda chave que aceita breakpoint.
 *   Aceita valor por breakpoint (`{ columns: { base: 1, sm: 2, md: 3 } }`):
 *   cada degrau vale onde o `KitDefaults` não diz nada.
 */
export function useKitDefaults<
  C extends KitComponentName,
  P extends Partial<KitComponentDefaults[C]>,
>(component: C, props: P, pieceDefaults?: Partial<KitComponentDefaults[C]>): P {
  // Lidos sempre, na mesma ordem (regra dos hooks), com ou sem `hide`.
  const levels = useContext(KitDefaultsContext);
  const { mobileBreakpoint } = useKit().display;
  const given = props as Record<string, unknown>;
  const hidden = useResolvedHide(component, given.hide as HideValue | undefined, levels);
  // Na peça sem estado, a função da instância sai já aqui, com aviso.
  const ownClassNames = instanceClassNames(component, given.classNames);
  const sameClassNames = ownClassNames === given.classNames;
  // Memoizado (antes do retorno antecipado, para a ordem dos hooks): a
  // referência fica estável entre renders, e `ref` em `slotProps` não recria
  // a função composta a cada render.
  const resolvedSlotProps = useMemo(
    () => (levels.length > 0 ? resolveSlotProps(levels, component, given.slotProps) : undefined),
    [levels, component, given.slotProps],
  );
  if (levels.length === 0 && !("hide" in given) && sameClassNames) return props;
  const resolved: Record<string, unknown> = { ...given };
  delete resolved.hide;
  if (!sameClassNames) resolved.classNames = ownClassNames;
  if (levels.length > 0) {
    const keys: Record<string, GlobalAccess> = valueKeys[component];
    const pieces = pieceDefaults as Record<string, unknown> | undefined;
    for (const key of Object.keys(keys)) {
      const own = given[key] as Responsive<unknown> | undefined;
      // O local vence inteiro; só `{ mobile: v }` compõe com o padrão.
      if (own !== undefined && !(isByBreakpoint(own) && "mobile" in own)) continue;
      const value = defaultFor(levels, component, key, keys[key]);
      if (own !== undefined) {
        resolved[key] = composeMobile(own, value, mobileBreakpoint, pieces?.[key]);
      } else if (value !== undefined) resolved[key] = value;
    }
    const className = resolveClassName(levels, component, given.className);
    if (className !== undefined) resolved.className = className;
    const classNames = resolveClassNames(levels, component, ownClassNames);
    if (classNames !== undefined) resolved.classNames = classNames;
    const slots = resolveSlots(levels, component, given.slots);
    if (slots !== undefined) resolved.slots = slots;
    if (resolvedSlotProps !== undefined) resolved.slotProps = resolvedSlotProps;
  }
  if (hidden) {
    resolved.className = cn(resolved.className as string | undefined, hidden);
  }
  // Só chaves de `KitComponentDefaults[C]` foram preenchidas, com valores
  // desse tipo, e a restrição de `P` garante que as props os aceitam.
  return resolved as P;
}

// Os `slots` dos níveis e da instância, parte a parte: vence o mais específico
// que define a parte (de fora para dentro, cada nível sobrescreve o anterior).
// `undefined` não conta; `null` conta ("sem conteúdo"). Sem `slots` em nenhum
// nível, devolve os da instância como vieram.
function resolveSlots(
  levels: readonly KitDefaults[],
  component: KitComponentName,
  given: unknown,
): Record<string, unknown> | undefined {
  const maps = [...ownValues(levels, component, "slots"), given].filter(
    (value): value is Record<string, unknown> => typeof value === "object" && value !== null,
  );
  if (maps.length === 0) return undefined;
  if (maps.length === 1 && maps[0] === given) return maps[0];
  const merged: Record<string, unknown> = {};
  for (const map of maps) {
    for (const [part, slot] of Object.entries(map)) {
      if (slot !== undefined) merged[part] = slot;
    }
  }
  return merged;
}

// Os `slotProps` dos níveis e da instância, subpeça a subpeça, pelas regras do
// `mergeSlotProps` (de fora para dentro, a instância por último). Sem
// `slotProps` em nenhum nível, devolve os da instância como vieram.
function resolveSlotProps(
  levels: readonly KitDefaults[],
  component: KitComponentName,
  given: unknown,
): Record<string, unknown> | undefined {
  const maps = [...ownValues(levels, component, "slotProps"), given].filter(
    (value): value is Record<string, object | undefined> =>
      typeof value === "object" && value !== null,
  );
  if (maps.length === 0) return undefined;
  // A regra da chave `slotProps` do `mergeSlotProps` (subpeça a subpeça); com
  // uma camada só, ela volta como veio.
  return mergeSlotProps<{ slotProps?: Record<string, unknown> }>(
    ...maps.map((map) => ({ slotProps: map })),
  ).slotProps;
}

// Do nível mais interno para fora; em cada nível, componente e depois global.
function defaultFor(
  levels: readonly KitDefaults[],
  component: KitComponentName,
  key: string,
  access: GlobalAccess,
): unknown {
  for (let index = levels.length - 1; index >= 0; index--) {
    const level = levels[index];
    const own = (level[component] as Record<string, unknown> | undefined)?.[key];
    if (own !== undefined) return own;
    if (access === false) continue;
    const shared = (level.global as Record<string, unknown> | undefined)?.[key];
    if (shared === undefined) continue;
    if (access === true) return shared;
    // O primeiro nível que traz a global decide: fora do subconjunto da peça,
    // ela fica no próprio padrão, sem herdar de um nível de fora.
    if (isByBreakpoint(shared)) {
      // Objeto por breakpoint: vale inteiro, como veio, quando todo valor dele
      // (inclusive o do `mobile`) está no subconjunto; quem resolve o
      // breakpoint é a peça.
      const outside = Object.values(shared).filter(
        (item) => item !== undefined && !access.includes(item),
      );
      if (outside.length === 0) return shared;
      warnOnce(
        `${component}.${key}: o valor por breakpoint do global traz ` +
          `${outside.map((item) => `"${String(item)}"`).join(", ")}, fora do que a peça aceita ` +
          `(${access.map((item) => `"${String(item)}"`).join(", ")}); usando o padrão da peça.`,
      );
      return undefined;
    }
    if (access.includes(shared)) return shared;
    // Objeto que não é por breakpoint (vazio, chave desconhecida) vai como JSON.
    const shown = typeof shared === "object" ? JSON.stringify(shared) : `"${String(shared)}"`;
    warnOnce(`${component} não aceita ${key} ${shown} do global; usando o padrão da peça.`);
    return undefined;
  }
  return undefined;
}
