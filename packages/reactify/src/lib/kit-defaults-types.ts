import type { FieldValues } from "react-hook-form";
import type { z } from "zod";

import type { Responsive } from "./breakpoints";
import type { ClassNames, SlotProps } from "./customization";
import type { KitDensity, KitRounded, KitVariant } from "../foundations/vocabulary";
import type { ActionBarProps } from "../components/actions/action-bar/action-bar";
import type { ActionMenuProps } from "../components/actions/action-menu/action-menu";
import type { ContextMenuProps } from "../components/actions/context-menu/context-menu";
import type { ButtonProps } from "../components/actions/button/button";
import type { ButtonGroupProps } from "../components/actions/button-group/button-group";
import type { ButtonToggleProps } from "../components/actions/button-toggle/button-toggle";
import type { SplitButtonProps } from "../components/actions/split-button/split-button";
import type { FabProps } from "../components/actions/fab/fab";
import type { SpinnerProps } from "../components/feedback/spinner/spinner";
import type { LoadingOverlayProps } from "../components/feedback/loading-overlay/loading-overlay";
import type { AvatarProps } from "../components/content/avatar/avatar";
import type { AvatarGroupProps } from "../components/content/avatar/avatar-group";
import type { CardProps } from "../components/content/card/card";
import type { ChipProps, ChipVariant } from "../components/content/chip/chip";
import type { ChipGroupProps } from "../components/content/chip/chip-group";
import type { CodeBlockProps } from "../components/content/code-block/code-block";
import type { MarkdownProps } from "../components/content/markdown/markdown";
import type { HighlightProps } from "../components/content/highlight/highlight";
import type { ImageProps } from "../components/content/image/image";
import type { ImageCompareProps } from "../components/content/image-compare/image-compare";
import type { LightboxProps } from "../components/overlay/lightbox/lightbox";
import type { TruncatedTextProps } from "../components/content/truncated-text/truncated-text";
import type { DataTableProps } from "../components/data/data-table/data-table";
import type { ListProps } from "../components/data/list/list";
import type { ListItemProps } from "../components/data/list/list-item";
import type { ExpandableTextProps } from "../components/content/expandable-text/expandable-text";
import type { CollapsibleProps } from "../components/content/collapsible/collapsible";
import type { ScrollAreaProps } from "../components/shell/scroll-area/scroll-area";
import type { TableProps } from "../components/data/table/table";
import type { AccordionProps } from "../components/content/accordion/accordion";
import type { RelativeTimeProps } from "../components/content/relative-time/relative-time";
import type { CountdownProps } from "../components/content/countdown/countdown";
import type { ChatProps } from "../components/content/chat/chat";
import type { CountUpProps } from "../components/content/count-up/count-up";
import type { RevealProps } from "../components/content/reveal/reveal";
import type { StatusDotProps } from "../components/content/status-dot/status-dot";
import type { PersonProps } from "../components/content/person/person";
import type { UserMenuProps } from "../components/shell/user-menu/user-menu";
import type { BadgeProps } from "../components/content/badge/badge";
import type { CarouselProps } from "../components/content/carousel/carousel";
import type { RatingProps } from "../components/content/rating/rating";
import type { TimelineProps } from "../components/data/timeline/timeline";
import type { TreeViewProps } from "../components/data/tree-view/tree-view";
import type { KanbanProps } from "../components/data/kanban/kanban";
import type { HeroProps } from "../components/marketing/hero/hero";
import type { AuthLayoutProps } from "../components/shell/auth-layout/auth-layout";
import type { FeatureProps } from "../components/marketing/feature/feature";
import type { FaqProps } from "../components/marketing/faq/faq";
import type { StatsProps } from "../components/marketing/stats/stats";
import type { PricingCardProps } from "../components/marketing/pricing-card/pricing-card";
import type { PricingComparisonProps } from "../components/marketing/pricing-comparison/pricing-comparison";
import type { TestimonialProps } from "../components/marketing/testimonial/testimonial";
import type { MarqueeProps } from "../components/marketing/marquee/marquee";
import type { CallToActionProps } from "../components/marketing/call-to-action/call-to-action";
import type { FooterProps } from "../components/marketing/footer/footer";
import type { GridProps } from "../components/shell/grid/grid";
import type { SectionProps } from "../components/shell/section/section";
import type { KbdProps } from "../components/content/kbd/kbd";
import type { QrCodeProps } from "../components/content/qr-code/qr-code";
import type { TextProps } from "../components/content/text/text";
import type { HeadingProps } from "../components/content/heading/heading";
import type { LinkProps } from "../components/content/link/link";
import type { DividerProps } from "../components/content/divider/divider";
import type { CopyButtonProps } from "../components/actions/copy-button/copy-button";
import type { ThemeToggleProps } from "../components/actions/theme-toggle/theme-toggle";
import type { SparklineProps } from "../components/data/sparkline/sparkline";
import type { BarChartProps } from "../components/data/bar-chart/bar-chart";
import type { LineChartProps } from "../components/data/line-chart/line-chart";
import type { DonutChartProps } from "../components/data/donut-chart/donut-chart";
import type { ScrollIndexProps } from "../components/data/scroll-index/scroll-index";
import type { DescriptionListProps } from "../components/data/description-list/description-list";
import type { MetricProps } from "../components/data/metric/metric";
import type { TableFiltersProps } from "../components/data/table-filters";
import type { AlertProps } from "../components/feedback/alert/alert";
import type { BannerProps } from "../components/feedback/banner/banner";
import type { CalendarProps } from "../components/data/calendar/calendar";
import type { EmptyStateProps } from "../components/feedback/empty-state/empty-state";
import type { ErrorPageProps } from "../components/feedback/error-page/error-page";
import type { ProgressProps } from "../components/feedback/progress/progress";
import type { MeterProps } from "../components/feedback/meter/meter";
import type { QueryStateProps } from "../components/feedback/query-state/query-state";
import type { SaveBarProps } from "../components/feedback/save-bar/save-bar";
import type { SkeletonProps } from "../components/feedback/skeleton/skeleton";
import type { ToastOptions } from "../components/feedback/toast/toast";
import type {
  AutocompleteFieldPart,
  AutocompleteFieldSlotProps,
  CheckboxFieldPart,
  DateFieldPart,
  FieldBoxStyle,
  FieldLabelPlacement,
  FieldPart,
  InputSlotProps,
  FileFieldPart,
  OtpFieldPart,
  RadioFieldLayout,
  RadioFieldPart,
  RadioIndicatorPlacement,
  SearchFieldPart,
  SearchFieldSlotProps,
  CascadeFieldPart,
  SelectFieldPart,
  SelectFieldSlotProps,
  TreeSelectFieldPart,
  TreeSelectFieldSlotProps,
  SliderFieldPart,
  SwitchFieldPart,
  ColorFieldPart,
  TagsFieldPart,
  TagsFieldSlotProps,
  MentionsFieldPart,
  MentionsFieldSlotProps,
  TimeFieldPart,
  MonthFieldPart,
  YearFieldPart,
  WeekFieldPart,
  DateTimeFieldPart,
} from "../components/form/field-types";
import type { FormBuilderProps } from "../components/form/form-builder";
import type { FormDialogProps } from "../components/form/form-dialog";
import type { TransferListProps } from "../components/form/transfer-list/transfer-list";
import type { NavListProps } from "../components/shell/nav/nav-list";
import type { BreadcrumbsProps } from "../components/navigation/breadcrumbs/breadcrumbs";
import type { CommandPaletteProps } from "../components/navigation/command-palette/command-palette";
import type { PaginationProps } from "../components/navigation/pagination/pagination";
import type { StepperProps } from "../components/navigation/stepper/stepper";
import type { MenubarProps } from "../components/navigation/menubar/menubar";
import type { TabsProps } from "../components/navigation/tabs/tabs";
import type { ConfirmationProps } from "../components/overlay/dialog/confirmation";
import type { DialogProps } from "../components/overlay/dialog/dialog";
import type { PopoverProps } from "../components/overlay/popover/popover";
import type { TooltipProps } from "../components/overlay/tooltip/tooltip";
import type { TourProps } from "../components/overlay/tour/tour";
import type { AppBarProps } from "../components/shell/app-bar/app-bar";
import type { AppShellProps } from "../components/shell/app-shell/app-shell";
import type { BottomNavProps } from "../components/shell/bottom-nav/bottom-nav";
import type { DrawerProps } from "../components/shell/drawer/drawer";
import type { PageProps } from "../components/shell/page/page";
import type { ColProps, ContainerProps, RowProps } from "../components/shell/row/row";
import type { ScrollRowProps } from "../components/shell/scroll-row/scroll-row";
import type { SplitLayoutProps } from "../components/shell/split-layout/split-layout";
import type { StackProps } from "../components/shell/stack/stack";
import type { HapticSequence } from "./haptics";

// Os tipos do `KitDefaults` (a forma de cada chave e as regras da `global`),
// fora do `kit-defaults.tsx`, que fica com o comportamento. O público sai
// reexportado de lá; o resto é interno ao kit.
/**
 * Props do vocabulário que valem para todo componente que as aceita com o
 * tipo comum (a chave `global`). `color` fica de fora de propósito: a cor diz
 * o papel (D2), e um papel único para o app inteiro pintaria avisos,
 * progresso e estados com a mesma cor. Cor padrão vai por componente
 * (`Button: { color: "primary" }`).
 *
 * `density` aceita valor por breakpoint (`{ base: "compact", md: "default" }`):
 * vale nas peças cuja `density` aceita breakpoint, inclusive os campos de
 * formulário (chave `Field`) e os presets do `Skeleton`.
 */
export interface VocabularyDefaults {
  variant: KitVariant;
  density: Responsive<KitDensity>;
  rounded: KitRounded;
}

export type SkeletonTableProps = Extract<SkeletonProps, { preset: "table" }>;

/**
 * As chaves do formato único de customização: `className` (a raiz),
 * `classNames` (as partes), `slots` (o conteúdo das partes) e `slotProps`
 * (as props de cada subpeça). Elas não são
 * props de valor: as classes somam entre os níveis em vez de substituir.
 */
export type CustomizationKey = "className" | "classNames" | "slots" | "slotProps";

/**
 * `Pick<P, K>` somado do `slotProps` de `P`, quando `P` tem essa prop: toda
 * peça com `slotProps` aceita o padrão dele sem listá-lo em cada chave. Sem
 * a prop, é o próprio `Pick`. Chave escrita como tipo literal (não `Pick`)
 * não ganha o `slotProps`: acrescente-o à mão quando a peça ganhar a prop.
 */
export type PickDefaults<P, K extends keyof P> = Pick<P, K> &
  ("slotProps" extends keyof P ? Pick<P, "slotProps" & keyof P> : unknown);

/**
 * As props que cada componente do kit aceita como padrão: as de vocabulário
 * que ele tem, com o tipo dele (`Card.variant` é `CardVariant`, não o
 * `KitVariant` do Button), as configuráveis fora do vocabulário e as chaves
 * de customização (`CustomizationKey`) que ele tem. `Field` vale para a
 * moldura de todos os campos de texto (`FieldBox`): texto, área de texto,
 * número, moeda, código, select, autocomplete, data e segredo. As
 * `classNames` dela (`fieldParts`) valem para o rótulo, a ajuda e o erro de
 * todo campo; as partes próprias de um tipo vão na chave dele
 * (`SelectField`, `FileField` e afins).
 */
export interface KitComponentDefaults {
  ActionBar: PickDefaults<ActionBarProps, "variant" | "overflowBelow" | "className" | "classNames">;
  ActionMenu: PickDefaults<ActionMenuProps, "rounded" | "className" | "classNames">;
  Alert: PickDefaults<
    AlertProps,
    | "variant"
    | "color"
    | "density"
    | "rounded"
    | "border"
    | "closable"
    | "className"
    | "classNames"
    | "slots"
  >;
  AppBar: PickDefaults<
    AppBarProps,
    "variant" | "menuButton" | "mobileMenu" | "className" | "classNames" | "slots"
  >;
  Calendar: PickDefaults<
    CalendarProps,
    "size" | "fullWidth" | "numberOfMonths" | "showOutsideDays" | "className" | "classNames"
  >;
  Banner: PickDefaults<
    BannerProps,
    "color" | "variant" | "align" | "sticky" | "closable" | "className" | "classNames" | "slots"
  >;
  AppShell: PickDefaults<
    AppShellProps,
    | "variant"
    | "layout"
    | "mobileBreakpoint"
    | "scroll"
    | "restoreScroll"
    | "className"
    | "classNames"
  >;
  /**
   * As partes próprias do autocomplete e o `slotProps` dele (o `ListItem` da
   * opção, o `Chip` das escolhas e o `popover` da moldura, que soma ao da
   * chave `Field`).
   */
  AutocompleteField: {
    classNames?: ClassNames<AutocompleteFieldPart>;
    slotProps?: SlotProps<AutocompleteFieldSlotProps>;
  };
  /**
   * O `rounded` vale só aqui: o da `global` não chega ao avatar (faria todo
   * avatar quadrado). O `badge` segue o raio resolvido. O `fallback` é o
   * slot da reserva (com `renderDefault`).
   */
  Avatar: PickDefaults<
    AvatarProps,
    "size" | "color" | "variant" | "ring" | "rounded" | "fallback" | "className" | "classNames"
  >;
  AvatarGroup: PickDefaults<
    AvatarGroupProps,
    "max" | "size" | "className" | "classNames" | "slots"
  >;
  Breadcrumbs: PickDefaults<BreadcrumbsProps, "maxItems" | "className" | "classNames" | "slots">;
  BottomNav: PickDefaults<BottomNavProps, "className" | "classNames" | "more" | "activeIcon">;
  /**
   * `size` não inclui `icon`: o botão só de ícone o declara na instância, e o
   * padrão de tamanho não o alcança. O padrão vale para todo botão de texto
   * sem `size`, inclusive os de dentro das peças do kit (rodapé do diálogo,
   * `SaveBar`, filtros); a instância com `size` vence. O mesmo vale para
   * `block`: ponha-o num `KitDefaults` em volta da área (o rodapé de um
   * formulário no celular), não no provider da raiz.
   *
   * `size` e `block` aceitam valor por breakpoint, como na instância
   * (`block: { mobile: true }`, `size: { base: "md", lg: "sm" }`). A instância
   * vence o padrão inteira; só `{ mobile: v }` compõe: `v` no celular e,
   * acima, este padrão (ver `useKitDefaults`).
   */
  Button: PickDefaults<
    ButtonProps,
    "variant" | "color" | "rounded" | "block" | "feedback" | "className" | "classNames" | "slots"
  > & {
    size?: Responsive<"sm" | "md" | "lg" | "xl">;
    /** Bloqueia os botões da subárvore (é como o `ButtonGroup` aplica o `disabled` dele). */
    disabled?: boolean | string;
  };
  ButtonGroup: PickDefaults<
    ButtonGroupProps,
    "variant" | "color" | "size" | "rounded" | "orientation" | "block" | "className"
  >;
  SplitButton: PickDefaults<
    SplitButtonProps,
    "variant" | "color" | "size" | "rounded" | "className" | "classNames" | "slotProps"
  >;
  Fab: PickDefaults<
    FabProps,
    "color" | "size" | "position" | "extended" | "backdrop" | "className" | "classNames"
  >;
  Spinner: PickDefaults<SpinnerProps, "size" | "color" | "className" | "classNames">;
  LoadingOverlay: PickDefaults<
    LoadingOverlayProps,
    "delay" | "backdrop" | "className" | "classNames" | "slotProps"
  >;
  /** A `global.variant` alcança o ButtonToggle só com `outlined`, `tonal`, `solo` e `text`. */
  ButtonToggle: PickDefaults<
    ButtonToggleProps,
    "variant" | "color" | "rounded" | "density" | "className" | "classNames"
  >;
  /**
   * `defaults` são padrões só para o conteúdo do cartão: o Card os aplica com
   * um `KitDefaults` em volta dos filhos, e o que vem da instância vence o da
   * chave. A `global.variant` alcança o Card só com `outlined`, `flat`,
   * `tonal` e `plain`.
   */
  Card: PickDefaults<
    CardProps,
    "variant" | "align" | "density" | "layout" | "className" | "classNames" | "slots" | "defaults"
  >;
  CheckboxField: { classNames?: ClassNames<CheckboxFieldPart> };
  /**
   * `variant` não inclui `plain` (só vale em chip clicável, e o chip estático
   * é o padrão): a `global.variant` alcança o Chip só com `flat`, `tonal`,
   * `outlined` e `text`.
   */
  Chip: {
    variant?: Exclude<ChipVariant, "plain">;
    color?: ChipProps["color"];
    density?: ChipProps["density"];
    size?: ChipProps["size"];
    className?: string;
    classNames?: ChipProps["classNames"];
    slotProps?: ChipProps["slotProps"];
  };
  ChipGroup: PickDefaults<
    ChipGroupProps,
    | "variant"
    | "color"
    | "density"
    | "size"
    | "filter"
    | "wrap"
    | "className"
    | "classNames"
    | "slots"
  >;
  CodeBlock: PickDefaults<CodeBlockProps, "theme" | "className" | "classNames">;
  /** O `useCollection`: o tamanho de página sem `pageSize` no estado (padrão 10). */
  Collection: { pageSize?: number };
  CommandPalette: PickDefaults<
    CommandPaletteProps,
    "closeOnSelect" | "className" | "classNames" | "slots"
  >;
  /**
   * O `confirm()` e o "Descartar alterações?" do `Dialog`. O host do
   * `confirm()` só é montado pelo `KitProvider` da raiz: para chegar nele, os
   * padrões ficam nesse provider.
   */
  Confirmation: PickDefaults<ConfirmationProps, "className" | "classNames" | "slots">;
  ContextMenu: PickDefaults<ContextMenuProps, "className" | "classNames">;
  Container: PickDefaults<ContainerProps, "width" | "gutters" | "className">;
  DataTable: PickDefaults<
    DataTableProps<never>,
    | "density"
    | "cardBelow"
    | "skeletonRows"
    | "divider"
    | "pageSizeOptions"
    | "pagination"
    | "scrollToTopOnPageChange"
    | "loadAhead"
    | "loadMoreSkeleton"
    | "stickyHeader"
    | "empty"
    | "errorMessage"
    | "className"
    | "classNames"
    | "slots"
  >;
  DateField: { classNames?: ClassNames<DateFieldPart> };
  DescriptionList: PickDefaults<
    DescriptionListProps,
    "layout" | "columns" | "density" | "className" | "classNames" | "slots"
  >;
  Dialog: PickDefaults<
    DialogProps,
    "size" | "mobile" | "fullscreen" | "closable" | "className" | "classNames" | "slots"
  >;
  Drawer: PickDefaults<
    DrawerProps,
    | "mode"
    | "expandOnHover"
    | "submenu"
    | "swipeToOpen"
    | "activeIcon"
    | "itemRounded"
    | "closable"
    | "backdrop"
    | "className"
    | "classNames"
  >;
  /**
   * O vazio do `EmptyState` e os quadros do vazio e do erro que o
   * `QueryState`, a `List` e a `DataTable` desenham com ele.
   */
  EmptyState: PickDefaults<EmptyStateProps, "frame" | "headingLevel" | "className" | "classNames">;
  /** A tela inteira de erro: o início do app (`homeHref`), o número grande, a altura e as classes. */
  ErrorPage: PickDefaults<
    ErrorPageProps,
    "homeHref" | "code" | "fill" | "headingLevel" | "className" | "classNames" | "slots"
  >;
  /** A `global.variant` alcança o Field só com `outlined` e `solo`. */
  Field: PickDefaults<FieldBoxStyle, "variant" | "density" | "rounded"> & {
    /**
     * Marca no rótulo: `"required"` põe ` *` (decorativo, `aria-hidden`) nos
     * campos obrigatórios; `"optional"` põe ` (opcional)` no nome acessível dos
     * que não são. Padrão `false` (sem marca).
     */
    requiredMark?: "required" | "optional" | false;
    /**
     * Botão "Limpar" em todo campo que o aceita (texto, área, número, moeda,
     * autocomplete e data). A config `clearable` do campo vence, inclusive
     * `false`.
     */
    clearable?: boolean;
    /** Onde fica o rótulo de todo campo (`labelPlacement`); a config do campo vence. */
    labelPlacement?: Responsive<FieldLabelPlacement>;
    classNames?: ClassNames<FieldPart>;
    /**
     * As subpeças da moldura de todo campo: o `popover` dos demais erros e o
     * `input` dos campos de texto (`InputSlotProps`, atributos nativos).
     */
    slotProps?: SlotProps<InputSlotProps>;
  };
  FileField: { classNames?: ClassNames<FileFieldPart> };
  /** O `validateOn` (quando o campo valida), além de `className` e `classNames`. */
  FormBuilder: PickDefaults<
    FormBuilderProps<z.ZodObject>,
    "validateOn" | "className" | "classNames"
  >;
  /**
   * O `confirmOnClose`, o `size` e o `validateOn` do `FormDialog` (sem o
   * `validateOn`, vale o da chave `FormBuilder`); `className` e `classNames`
   * (as partes do `Dialog`) somam aos da chave `Dialog`. O `slotProps` vale
   * para as subpeças do diálogo (`dialog`, `stepper`, os botões) e do
   * formulário de dentro, que também lê o `slotProps` da chave `FormBuilder`.
   */
  FormDialog: PickDefaults<
    FormDialogProps<z.ZodObject>,
    "confirmOnClose" | "size" | "validateOn" | "className" | "classNames"
  >;
  TransferList: PickDefaults<
    TransferListProps,
    "searchable" | "reorderable" | "titles" | "emptyText" | "className" | "classNames"
  >;
  /**
   * A vibração do `useHaptic` e do `feedback.haptic` do `Button`. Os nomes de
   * `patterns` somam entre os níveis (o mais interno vence por nome) e aos do
   * kit (`hapticPresets`).
   */
  Haptics: {
    /**
     * `false` desliga a vibração da subárvore (preferência do app ou da
     * pessoa). O movimento reduzido não a desliga. Padrão `true`.
     */
    enabled?: boolean;
    /**
     * Nomes de vibração: trocam o valor de um nome do kit (`tap: 25`) ou
     * acrescentam nomes (`heart: [10, 30, 60]`), no formato da Vibration API.
     */
    patterns?: Readonly<Record<string, HapticSequence>>;
  };
  /** O `className` e o `classNames` (a parte `mark`) do `Highlight`. */
  Highlight: PickDefaults<HighlightProps, "className" | "classNames">;
  /**
   * O `rounded` vale só aqui, como no `Avatar`: o da `global` não chega à
   * imagem (arredondaria toda imagem).
   */
  Image: PickDefaults<
    ImageProps,
    "aspect" | "fit" | "rounded" | "fallback" | "fallbackColor" | "className" | "classNames"
  >;
  /** A comparação antes e depois: a proporção, o raio, o sentido e as classes. */
  ImageCompare: PickDefaults<
    ImageCompareProps,
    "aspect" | "rounded" | "orientation" | "className" | "classNames" | "slotProps"
  >;
  /** A galeria em tela cheia: o laço das setas e as classes. */
  Lightbox: PickDefaults<
    LightboxProps,
    "loop" | "zoomable" | "maxZoom" | "thumbnails" | "className" | "classNames"
  >;
  List: PickDefaults<
    ListProps<never>,
    | "density"
    | "columns"
    | "empty"
    | "mediaSize"
    | "mediaFrame"
    | "animate"
    | "loadAhead"
    | "loadMoreSkeleton"
    | "className"
    | "classNames"
    | "slots"
  >;
  ListItem: PickDefaults<ListItemProps, "density" | "metaLayout" | "className" | "classNames">;
  Markdown: PickDefaults<MarkdownProps, "externalLinks" | "className" | "classNames" | "slots">;
  Metric: PickDefaults<
    MetricProps,
    "layout" | "size" | "animate" | "chevron" | "className" | "classNames" | "slots"
  >;
  /**
   * A navegação por config da `Drawer`. O `submenu` e o `activeIcon` valem
   * quando a `Drawer` não recebe o dela (nem o tem na chave `Drawer`).
   */
  NavList: PickDefaults<NavListProps, "submenu" | "activeIcon" | "itemRounded" | "classNames">;
  OtpField: { classNames?: ClassNames<OtpFieldPart> };
  Page: PickDefaults<
    PageProps,
    | "headerVariant"
    | "divider"
    | "width"
    | "actionsPlacement"
    | "breadcrumbsPlacement"
    | "className"
    | "classNames"
    | "slots"
  >;
  Pagination: PickDefaults<
    PaginationProps,
    | "layout"
    | "siblings"
    | "boundaries"
    | "showEdges"
    | "density"
    | "rounded"
    | "className"
    | "classNames"
    | "slots"
  >;
  Popover: PickDefaults<PopoverProps, "offset" | "className" | "classNames" | "slots">;
  Progress: PickDefaults<ProgressProps, "type" | "size" | "color" | "className" | "classNames">;
  Meter: PickDefaults<MeterProps, "type" | "size" | "color" | "className" | "classNames">;
  QueryState: PickDefaults<
    QueryStateProps<never>,
    | "empty"
    | "emptyFiltered"
    | "refreshing"
    | "error"
    | "errorMessage"
    | "frame"
    | "headingLevel"
    | "className"
    | "classNames"
    | "slots"
  >;
  /**
   * A forma das opções (`layout`: `list` ou `cards`), o lado do botão nos
   * cartões (`indicatorPlacement`, sem efeito em `list`) e as partes próprias.
   */
  RadioField: {
    layout?: RadioFieldLayout;
    indicatorPlacement?: RadioIndicatorPlacement;
    classNames?: ClassNames<RadioFieldPart>;
  };
  Row: PickDefaults<RowProps, "gap" | "className">;
  Col: PickDefaults<ColProps, "className">;
  SaveBar: PickDefaults<
    SaveBarProps,
    "placement" | "persistent" | "warnOnUnload" | "className" | "classNames" | "slots"
  >;
  ScrollRow: PickDefaults<
    ScrollRowProps,
    | "arrows"
    | "swipe"
    | "step"
    | "snap"
    | "centerActive"
    | "gap"
    | "itemWidth"
    | "className"
    | "classNames"
    | "slots"
  >;
  ScrollIndex: PickDefaults<
    ScrollIndexProps,
    "layout" | "hideDelay" | "dragDelay" | "className" | "classNames" | "slots"
  >;
  /**
   * A busca: a pausa do `onQueryChange` (`debounce`, padrão o `Timing.debounce`, 300 ms), as
   * classes da raiz e das partes próprias e o `slotProps` (o `ListItem` da
   * sugestão e o `popover` da moldura).
   */
  SearchField: {
    debounce?: number;
    className?: string;
    classNames?: ClassNames<SearchFieldPart>;
    slotProps?: SlotProps<SearchFieldSlotProps>;
  };
  /** As partes próprias do campo de cascata: o painel, a coluna de cada nível, cada opção e a faixa de voltar do celular. */
  CascadeField: { classNames?: ClassNames<CascadeFieldPart> };
  /**
   * As partes próprias do select, o `slotProps` dele (o `ListItem` da opção e
   * o `popover` da moldura) e o `maxLabels` (rótulos no gatilho do
   * `multiple` antes do "+N").
   */
  SelectField: {
    maxLabels?: number;
    classNames?: ClassNames<SelectFieldPart>;
    slotProps?: SlotProps<SelectFieldSlotProps>;
  };
  /**
   * As partes próprias do campo de árvore (`popup`, `search`), o `slotProps`
   * dele (a `TreeView` do painel e o `popover` da moldura) e o `maxLabels`.
   */
  TreeSelectField: {
    maxLabels?: number;
    classNames?: ClassNames<TreeSelectFieldPart>;
    slotProps?: SlotProps<TreeSelectFieldSlotProps>;
  };
  // `density` vale nos presets `table`, `list` e `card` (o tipo é o mesmo nos três).
  Skeleton: PickDefaults<
    SkeletonTableProps,
    "density" | "cardBelow" | "animation" | "className" | "classNames"
  >;
  SliderField: { classNames?: ClassNames<SliderFieldPart> };
  SplitLayout: PickDefaults<
    SplitLayoutProps,
    "asideWidth" | "asideSide" | "stackBelow" | "stickyOffset" | "className" | "classNames"
  >;
  Stack: PickDefaults<StackProps, "gap" | "className">;
  Stepper: PickDefaults<
    StepperProps,
    "layout" | "clickable" | "actions" | "keepMounted" | "className" | "classNames" | "slots"
  >;
  SwitchField: { classNames?: ClassNames<SwitchFieldPart> };
  /**
   * As partes próprias do campo de etiquetas e o `slotProps` dele (o `Chip`
   * de cada etiqueta e o `ListItem` de cada sugestão).
   */
  TagsField: {
    classNames?: ClassNames<TagsFieldPart>;
    slotProps?: SlotProps<TagsFieldSlotProps>;
  };
  /**
   * As partes próprias do campo de menções e o `slotProps` dele (o `ListItem`
   * de cada sugestão).
   */
  MentionsField: {
    classNames?: ClassNames<MentionsFieldPart>;
    slotProps?: SlotProps<MentionsFieldSlotProps>;
  };
  /** As partes próprias do campo de hora: o painel e cada horário da lista. */
  TimeField: { classNames?: ClassNames<TimeFieldPart> };
  /** As partes próprias do campo de mês: o painel e cada célula das grades de meses e de anos. */
  MonthField: { classNames?: ClassNames<MonthFieldPart> };
  /** As partes próprias do campo de ano: o painel e cada ano da grade. */
  YearField: { classNames?: ClassNames<YearFieldPart> };
  /** As partes próprias do campo de semana: o painel e o calendário dentro dele. */
  WeekField: { classNames?: ClassNames<WeekFieldPart> };
  /** As partes próprias do campo de data e hora: o painel, o calendário e cada horário da lista. */
  DateTimeField: { classNames?: ClassNames<DateTimeFieldPart> };
  /**
   * As partes próprias do campo de cor: a amostra, o painel, a área, os
   * trilhos, o marcador e a paleta.
   */
  ColorField: { classNames?: ClassNames<ColorFieldPart> };
  TableFilters: PickDefaults<
    TableFiltersProps<FieldValues>,
    "collapse" | "fieldColumns" | "className" | "classNames" | "slots"
  >;
  Menubar: PickDefaults<MenubarProps, "collapsed" | "className" | "classNames">;
  Tabs: PickDefaults<
    TabsProps,
    | "variant"
    | "color"
    | "keepMounted"
    | "direction"
    | "align"
    | "className"
    | "classNames"
    | "slots"
  >;
  /**
   * Tempos que a pessoa percebe, em ms. A instância vence (o `delay` do
   * `useDebouncedCallback`); depois vem o `KitDefaults` mais interno.
   */
  Timing: {
    /**
     * Pausa na digitação: lida por `useDebouncedValue` e
     * `useDebouncedCallback` quando chamados sem `delay`. Padrão 300.
     */
    debounce?: number;
    /**
     * Quanto o "feito" fica à vista: o sucesso do `Button` e do envio do
     * `FormBuilder`, o `copied` do `useCopy` e o "Copiado" do `CodeBlock`.
     * Padrão 2000.
     */
    success?: number;
  };
  Toast: PickDefaults<
    ToastOptions,
    "className" | "classNames" | "headingLevel" | "actionPlacement"
  >;
  /**
   * O `delay` vale também para o grupo de dicas que o `KitProvider` monta
   * (inclusive as dicas do primitivo); o `KitProvider` aninhado monta um
   * grupo próprio para a subárvore, com o `delay` dele.
   */
  Tooltip: PickDefaults<TooltipProps, "delay" | "align" | "className" | "classNames">;
  /** O passeio guiado: a folga do destaque, o alvo clicável, as classes e o slot do cartão. */
  Tour: PickDefaults<TourProps, "padding" | "interactive" | "className" | "classNames" | "slots">;
  TruncatedText: PickDefaults<TruncatedTextProps, "className" | "classNames">;
  ExpandableText: PickDefaults<ExpandableTextProps, "lines" | "className" | "classNames">;
  /** O trecho que abre e fecha: o botão em largura toda, a seta e o conteúdo mantido no DOM. */
  Collapsible: PickDefaults<
    CollapsibleProps,
    "block" | "chevron" | "keepMounted" | "className" | "classNames"
  >;
  /** A área que rola: o esmaecimento das pontas e quando a barra aparece. */
  ScrollArea: PickDefaults<ScrollAreaProps, "fade" | "scrollbar" | "className" | "classNames">;
  /** A tabela simples: densidade, listrado, fio entre linhas e cabeçalho preso. */
  Table: PickDefaults<
    TableProps<unknown>,
    "density" | "striped" | "dividers" | "stickyHeader" | "className" | "classNames"
  >;
  Accordion: PickDefaults<
    AccordionProps,
    | "variant"
    | "separated"
    | "density"
    | "chevron"
    | "headingLevel"
    | "keepMounted"
    | "className"
    | "classNames"
  >;
  Countdown: PickDefaults<
    CountdownProps,
    | "units"
    | "layout"
    | "size"
    | "variant"
    | "color"
    | "length"
    | "announce"
    | "className"
    | "classNames"
  >;
  Chat: PickDefaults<
    ChatProps,
    "variant" | "markdown" | "attachments" | "className" | "classNames" | "slots"
  >;
  CountUp: PickDefaults<
    CountUpProps,
    "format" | "duration" | "animate" | "className" | "classNames"
  >;
  RelativeTime: PickDefaults<
    RelativeTimeProps,
    "length" | "format" | "absoluteAfter" | "interval" | "tooltip" | "className"
  >;
  Kbd: PickDefaults<KbdProps, "size" | "separator" | "className" | "classNames">;
  QrCode: PickDefaults<QrCodeProps, "size" | "level" | "margin" | "className" | "classNames">;
  Text: PickDefaults<TextProps, "size" | "color" | "wrap" | "className">;
  Heading: PickDefaults<HeadingProps, "color" | "wrap" | "className">;
  Link: PickDefaults<
    LinkProps,
    "color" | "underline" | "newTab" | "externalIcon" | "className" | "classNames"
  >;
  Divider: PickDefaults<
    DividerProps,
    "labelPosition" | "line" | "spacing" | "decorative" | "className" | "classNames"
  >;
  CopyButton: PickDefaults<CopyButtonProps, "variant" | "color" | "size" | "timeout" | "className">;
  ThemeToggle: PickDefaults<
    ThemeToggleProps,
    "mode" | "transition" | "variant" | "color" | "className"
  >;
  StatusDot: PickDefaults<StatusDotProps, "color" | "size" | "className" | "classNames">;
  Person: PickDefaults<
    PersonProps,
    "size" | "layout" | "color" | "className" | "classNames" | "slotProps"
  >;
  UserMenu: PickDefaults<
    UserMenuProps,
    "trigger" | "size" | "color" | "className" | "classNames" | "slots" | "slotProps"
  >;
  Badge: PickDefaults<
    BadgeProps,
    | "color"
    | "variant"
    | "size"
    | "max"
    | "showZero"
    | "placement"
    | "overlap"
    | "className"
    | "classNames"
  >;
  Rating: PickDefaults<RatingProps, "max" | "size" | "color" | "className" | "classNames">;
  Carousel: PickDefaults<
    CarouselProps,
    | "slidesPerView"
    | "step"
    | "gap"
    | "align"
    | "loop"
    | "autoplay"
    | "arrows"
    | "indicators"
    | "orientation"
    | "transition"
    | "thumbnailsPosition"
    | "className"
    | "classNames"
    | "slotProps"
    | "slots"
  >;
  Kanban: PickDefaults<
    KanbanProps,
    "readonly" | "headingLevel" | "className" | "classNames" | "slots"
  >;
  TreeView: PickDefaults<
    TreeViewProps,
    "expandOn" | "guides" | "density" | "className" | "classNames" | "slots"
  >;
  Timeline: PickDefaults<
    TimelineProps,
    "color" | "size" | "density" | "headingLevel" | "className" | "classNames"
  >;
  AuthLayout: PickDefaults<
    AuthLayoutProps,
    | "variant"
    | "size"
    | "align"
    | "backdrop"
    | "headingLevel"
    | "asidePosition"
    | "asideHide"
    | "className"
    | "classNames"
  >;
  CallToAction: PickDefaults<
    CallToActionProps,
    | "layout"
    | "variant"
    | "color"
    | "backdrop"
    | "width"
    | "headingLevel"
    | "className"
    | "classNames"
  >;
  Footer: PickDefaults<
    FooterProps,
    "layout" | "tone" | "width" | "headingLevel" | "className" | "classNames"
  >;
  Hero: PickDefaults<
    HeroProps,
    "layout" | "backdrop" | "width" | "headingLevel" | "className" | "classNames"
  >;
  Feature: PickDefaults<
    FeatureProps,
    "layout" | "color" | "centered" | "headingLevel" | "className" | "classNames"
  >;
  Faq: PickDefaults<
    FaqProps,
    | "layout"
    | "variant"
    | "searchable"
    | "anchors"
    | "anchorPrefix"
    | "headingLevel"
    | "className"
    | "classNames"
    | "slots"
  >;
  Stats: PickDefaults<
    StatsProps,
    "columns" | "variant" | "dividers" | "align" | "size" | "animate" | "className" | "classNames"
  >;
  PricingCard: PickDefaults<PricingCardProps, "headingLevel" | "className" | "classNames">;
  PricingComparison: PickDefaults<
    PricingComparisonProps,
    "stickyHeader" | "className" | "classNames" | "slots"
  >;
  Testimonial: PickDefaults<TestimonialProps, "variant" | "size" | "className" | "classNames">;
  Marquee: PickDefaults<
    MarqueeProps,
    | "duration"
    | "direction"
    | "pauseOnHover"
    | "fade"
    | "align"
    | "gap"
    | "className"
    | "classNames"
  >;
  Grid: PickDefaults<
    GridProps,
    "minItemWidth" | "maxColumns" | "gap" | "fit" | "reveal" | "className"
  >;
  Section: PickDefaults<
    SectionProps,
    "align" | "tone" | "spacing" | "width" | "headingLevel" | "className" | "classNames"
  >;
  Reveal: PickDefaults<
    RevealProps,
    "effect" | "delay" | "stagger" | "once" | "threshold" | "className"
  >;
  Sparkline: PickDefaults<
    SparklineProps,
    "type" | "color" | "smooth" | "height" | "showLast" | "animate" | "className" | "classNames"
  >;
  BarChart: PickDefaults<
    BarChartProps<never>,
    | "direction"
    | "stacked"
    | "valueLabels"
    | "height"
    | "grid"
    | "legend"
    | "tickFormat"
    | "animate"
    | "className"
    | "classNames"
    | "slots"
  >;
  LineChart: PickDefaults<
    LineChartProps<never>,
    | "type"
    | "smooth"
    | "dots"
    | "height"
    | "grid"
    | "legend"
    | "tickFormat"
    | "animate"
    | "className"
    | "classNames"
    | "slots"
  >;
  DonutChart: PickDefaults<
    DonutChartProps<never>,
    | "type"
    | "size"
    | "thickness"
    | "legend"
    | "legendValues"
    | "animate"
    | "className"
    | "classNames"
    | "slots"
  >;
}

export type KitComponentName = keyof KitComponentDefaults;
