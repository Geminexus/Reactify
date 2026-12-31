/**
 * Fronteira pública dos helpers do kit (`@geminexus/reactify/helpers`).
 *
 * Só o que está reexportado aqui, por nome, é API pública: classes (`cn`),
 * máscaras, regras de validação, mapa de erros do Zod, formatação, breakpoints de
 * tela e de contêiner, animação de lista e o motor de dados (filtro, busca,
 * ordem e página), anúncio ao leitor de tela, cópia, espera da digitação,
 * plural, medida de elemento, rota ativa e link externo, a geometria da casca, o
 * motor de arrasto e a vibração do aparelho (`haptic`, `useHaptic`).
 * Todo o resto de `lib/` e `hooks/` é interno ao kit e pode mudar sem aviso,
 * exceto os `lib/…` de setup. Exceção deste ponto único: as funções do
 * formato de customização (`renderSlot`, `resolvePartClass`,
 * `mergeSlotProps`) moram em `lib/customization`, ao lado dos tipos, e saem
 * pela raiz e por `@geminexus/reactify/lib/customization`.
 */
export { cn } from "./lib/utils";
export { applyMask, unmask, maskPresets } from "./lib/masks";
export type { MaskPreset, MaskPattern } from "./lib/masks";
export { rules } from "./lib/rules";
export type { Rule, RuleOptions } from "./lib/rules";
export { createKitErrorMap } from "./lib/error-map";
export {
  formatNumber,
  formatCount,
  formatMoney,
  formatMoneyInput,
  parseMoney,
  formatDate,
  formatRelative,
  formatBytes,
  formatPlural,
  compareText,
  toLocalDate,
} from "./lib/format";
export { dateInputFormat, formatDateInput, parseDateInput } from "./lib/date-input";
export { dateRangePreset, dateRangePresetIds } from "./lib/date-presets";
export type { DateRange, DateRangePresetId } from "./lib/date-presets";
export type {
  NumberFormat,
  NumberFormatOptions,
  DateFormat,
  PluralForms,
  RelativeTimeOptions,
  RelativeTimeStyle,
} from "./lib/format";
export type { DateInputFormat, DateInputPart } from "./lib/date-input";
export { useFormat } from "./lib/use-format";
export type { KitFormat } from "./lib/use-format";
export {
  kitBreakpoints,
  breakpointQuery,
  resolveResponsive,
  normalizeResponsive,
} from "./lib/breakpoints";
export type {
  KitBreakpoint,
  KitBreakpointName,
  Responsive,
  ResponsiveOptions,
} from "./lib/breakpoints";
export {
  responsiveClasses,
  useResponsiveClasses,
  hideClass,
  useHideClass,
} from "./lib/responsive-classes";
export type {
  ResponsiveTable,
  ResponsiveTables,
  ResponsiveClassesOptions,
  HideValue,
  HideClassOptions,
} from "./lib/responsive-classes";
export { ResponsiveScopeProvider, useResponsiveScope } from "./lib/responsive-scope";
export type { ResponsiveScope, ResponsiveScopeProviderProps } from "./lib/responsive-scope";
export { useMediaQuery } from "./hooks/use-media-query";
export { useDisplay, useBreakpoint } from "./lib/use-display";
export type { KitDisplay, KitBreakpointFlags } from "./lib/use-display";
export {
  useContainerDisplay,
  useElementSize,
  useResponsiveValue,
} from "./lib/use-container-display";
export type { ContainerDisplay, ElementSize, ElementTarget } from "./lib/use-container-display";
export { useElementMeasure } from "./lib/resize-store";
export { listItemPresence } from "./lib/presence";
export { useShellGeometry } from "./lib/shell-geometry";
export type { ShellGeometry, ShellInsets, ShellScrollMode } from "./lib/shell-geometry";
export { useInView } from "./lib/use-in-view";
export type { InViewOptions } from "./lib/use-in-view";
export { useScrollRegion } from "./lib/use-scroll-region";
export type {
  ScrollRegion,
  ScrollRegionOptions,
  ScrollRegionProps,
  OverflowAxis,
  OverflowEdges,
} from "./lib/use-scroll-region";
export { findActiveNavId } from "./components/shell/nav/nav";
export { isExternalHref, matchActivePath } from "./lib/active-path";
export { faqStructuredData, jsonLdScriptText } from "./lib/faq-structured-data";
export type { FaqEntry, FaqStructuredData } from "./lib/faq-structured-data";
export { useCurrentPath } from "./lib/current-path";
export type { PathCandidate } from "./lib/active-path";
export { createLinkRenderer, splitHref } from "./lib/link-renderer";
export type { HrefParts, LinkRendererOptions, LinkRouter } from "./lib/link-renderer";
export { errorStatus, errorDetail, errorKind } from "./lib/error-detail";
export type { ErrorKind } from "./lib/error-detail";
export { useControllableState } from "./lib/use-controllable-state";
export type { ControllableStateOptions } from "./lib/use-controllable-state";
export { useDraft } from "./lib/use-draft";
export { useSingleValue, type SingleValueProps } from "./lib/use-single-value";
export {
  useUnsavedChanges,
  type UnsavedChanges,
  type UnsavedChangesOptions,
} from "./lib/use-unsaved-changes";
export type { Draft, DraftOptions } from "./lib/use-draft";
export { filterItems, searchItems, sortItems, paginateItems, queryItems } from "./lib/collection";
export type {
  CollectionState,
  DataField,
  CollectionOptions,
  QueryContext,
  CollectionPage,
} from "./lib/collection";
export { useCollection } from "./lib/use-collection";
export type { UseCollectionOptions, CollectionResult } from "./lib/use-collection";
export { useDebouncedValue, useDebouncedCallback } from "./lib/use-debounced";
export type { DebouncedFunction } from "./lib/use-debounced";
export { highlightMatch } from "./lib/highlight-match";
export type { HighlightSegment } from "./lib/highlight-match";
export { useCopy } from "./lib/use-copy";
export type { CopyOptions, CopyState } from "./lib/use-copy";
export { useAnnounce } from "./lib/announcer";
export type { Announce, AnnouncePoliteness } from "./lib/announcer";
export { initials } from "./lib/initials";
export {
  parseColor,
  formatColor,
  colorContrast,
  type RgbaColor,
  type ColorFormat,
} from "./lib/color";
export { useOnline } from "./lib/use-online";
export { useNow } from "./lib/use-now";
export { useHydrated } from "./lib/use-hydrated";
export { useCountUp } from "./lib/use-count-up";
export type { CountUpOptions } from "./lib/use-count-up";
export { useCountdown } from "./lib/use-countdown";
export type { CountdownOptions, CountdownState, CountdownUnit } from "./lib/use-countdown";
export { useShortcut } from "./lib/use-shortcut";
export type { ShortcutOptions } from "./lib/use-shortcut";
export { matchShortcut, parseShortcut, shortcutKeys, isApplePlatform } from "./lib/shortcut";
export type { ParsedShortcut, ShortcutKey } from "./lib/shortcut";
export { qrCodeMatrix, qrCodeSvg } from "./lib/qr-encode";
export type { QrErrorLevel, QrMatrix, QrMatrixOptions, QrSvgOptions } from "./lib/qr-encode";
export { useSwipeGesture } from "./lib/use-swipe-gesture";
export type {
  SwipeDirection,
  SwipeTarget,
  SwipeProgress,
  SwipeEnd,
  SwipeStart,
  SwipeGestureOptions,
} from "./lib/use-swipe-gesture";
export { haptic, hapticPresets } from "./lib/haptics";
export type { HapticName, HapticOptions, HapticPattern, HapticSequence } from "./lib/haptics";
export { useHaptic } from "./lib/use-haptic";
export { parseMentions, formatMention } from "./lib/mentions";
export { monthRange, weekRange, yearRange, toMonthValue, toWeekValue } from "./lib/period";
export type { PeriodRange } from "./lib/period";
export type { Mention, ParsedMentions, ParseMentionsOptions } from "./lib/mentions";
