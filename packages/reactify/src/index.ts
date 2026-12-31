// Ponto de entrada do pacote (`@geminexus/reactify`): os componentes, os
// helpers, os módulos de setup de `lib` e os tipos do vocabulário. Os
// subcaminhos seguem valendo e importam o mesmo módulo.
//
// Fora daqui, de propósito: os primitivos (dividem nomes com os componentes,
// como `Button` e `Dialog`; ficam em `@geminexus/reactify/primitives`), os
// blocos de `storybook/*` (dependem dos peers opcionais) e o CSS.
//
// Nome repetido entre dois `export *` é erro de tipo (TS2308) e reprova o
// `make code:typecheck`. Conflito real se resolve com reexport nomeado e uma
// linha de comentário, nunca renomeando a API.

// Ações
export * from "./components/actions/button/button";
export * from "./components/actions/action-menu/action-menu";
export * from "./components/actions/action-bar/action-bar";
export * from "./components/actions/context-menu/context-menu";
export * from "./components/actions/button-group/button-group";
export * from "./components/actions/button-toggle/button-toggle";
export * from "./components/actions/split-button/split-button";
export * from "./components/actions/fab/fab";
export * from "./components/feedback/spinner/spinner";
export * from "./components/feedback/loading-overlay/loading-overlay";
export * from "./components/actions/copy-button/copy-button";
export * from "./components/actions/theme-toggle/theme-toggle";

// Conteúdo
export * from "./components/content/accordion/accordion";
export * from "./components/content/avatar/avatar";
export * from "./components/content/avatar/avatar-group";
export * from "./components/content/card/card";
export * from "./components/content/carousel/carousel";
export * from "./components/content/chip/chip";
export * from "./components/content/chip/chip-group";
export * from "./components/content/code-block/code-block";
export * from "./components/content/highlight/highlight";
export * from "./components/content/image/image";
export * from "./components/content/image-compare/image-compare";
export * from "./components/content/markdown/markdown";
export * from "./components/content/divider/divider";
export * from "./components/content/kbd/kbd";
export * from "./components/content/qr-code/qr-code";
export * from "./components/content/text/text";
export * from "./components/content/heading/heading";
export * from "./components/content/link/link";
export * from "./components/content/rating/rating";
export * from "./components/content/relative-time/relative-time";
export * from "./components/content/countdown/countdown";
export * from "./components/content/chat/chat";
export * from "./components/content/count-up/count-up";
export * from "./components/content/status-dot/status-dot";
export * from "./components/content/person/person";
export * from "./components/content/badge/badge";
export * from "./components/content/reveal/reveal";
export * from "./components/content/truncated-text/truncated-text";

// Dados
export * from "./components/data/data-table/data-table";
export * from "./components/data/table/table";
// `CellContent` é interno (só o cartão de linha o usa): fica nos subcaminhos.
export {
  cellValue,
  type ColumnConfig,
  type ColumnMinWidth,
  type ColumnType,
} from "./components/data/data-table/columns";
export * from "./components/data/table-filters";
export * from "./components/data/list/list";
export * from "./components/content/expandable-text/expandable-text";
export * from "./components/content/collapsible/collapsible";
export type { ListEndProps } from "./components/data/list/list-end";
export * from "./components/data/scroll-index/scroll-index";
export * from "./components/data/list/list-item";
export {
  ListItemActions,
  ListItemCover,
  ListItemDescription,
  ListItemDetails,
  ListItemMedia,
  ListItemMeta,
  ListItemPosition,
  ListItemStatus,
  ListItemTitle,
  type ListItemActionMenuProps,
  type ListItemDomProps,
  type ListCoverSize,
  type ListMediaFrame,
  type ListMediaSize,
} from "./components/data/list/list-item-parts";
export * from "./components/data/description-list/description-list";
export * from "./components/data/metric/metric";
export * from "./components/data/sparkline/sparkline";
export * from "./components/data/bar-chart/bar-chart";
export * from "./components/data/line-chart/line-chart";
export * from "./components/data/donut-chart/donut-chart";
export * from "./components/data/timeline/timeline";
export * from "./components/data/calendar/calendar";
export * from "./components/data/tree-view/tree-view";

// Página de apresentação.
export * from "./components/marketing/hero/hero";
export * from "./components/marketing/feature/feature";
export * from "./components/marketing/faq/faq";
export * from "./components/marketing/stats/stats";
export * from "./components/marketing/pricing-card/pricing-card";
export * from "./components/marketing/pricing-comparison/pricing-comparison";
export * from "./components/marketing/testimonial/testimonial";
export * from "./components/marketing/marquee/marquee";
export * from "./components/marketing/call-to-action/call-to-action";
export * from "./components/marketing/footer/footer";
export * from "./components/shell/grid/grid";
export * from "./components/shell/section/section";

// Retorno
export * from "./components/feedback/alert/alert";
export * from "./components/feedback/banner/banner";
export * from "./components/data/kanban/kanban";
export * from "./components/feedback/empty-state/empty-state";
export * from "./components/feedback/error-page/error-page";
// `ConfirmHost` é interno (o `KitProvider` o monta): fica nos subcaminhos.
export { confirm, type ConfirmOptions } from "./components/feedback/confirm-dialog/confirm-dialog";
export * from "./components/feedback/progress/progress";
export * from "./components/feedback/meter/meter";
export * from "./components/feedback/query-state/query-state";
export * from "./components/feedback/save-bar/save-bar";
export * from "./components/feedback/skeleton/skeleton";
// `ToastCard` (e `ToastCardProps`) é interno (o `Toaster` o desenha): fica nos subcaminhos.
export {
  toast,
  Toaster,
  toastParts,
  toastStates,
  type ToastAction,
  type ToastApi,
  type ToastCloseReason,
  type ToastCustomOptions,
  type ToastId,
  type ToastOptions,
  type ToastPart,
  type ToastPosition,
  type ToasterProps,
  type ToastPromiseMessages,
  type ToastRenderApi,
  type ToastTone,
} from "./components/feedback/toast/toast";

// Formulário
export * from "./components/form/form-builder";
export * from "./components/form/form-dialog";
// Só a função e o tipo das opções: o host é interno (o `KitProvider` o monta).
export { openFormDialog, type OpenFormDialogOptions } from "./components/form/open-form-dialog";
export * from "./components/form/form-submit-error";
export * from "./components/form/form-sections";
export * from "./components/form/transfer-list/transfer-list";
export * from "./components/form/field-types";
// Os `*FieldRenderer` são internos (o `FormBuilder` e o `TableFilters` os usam): ficam nos subcaminhos.
export {
  TextField,
  type TextFieldConfig,
  type TextFieldProps,
} from "./components/form/fields/text-field";
export {
  TextareaField,
  type TextareaFieldConfig,
  type TextareaFieldProps,
} from "./components/form/fields/textarea-field";
export {
  NumberField,
  type NumberFieldConfig,
  type NumberFieldProps,
} from "./components/form/fields/number-field";
export {
  CurrencyField,
  type CurrencyFieldConfig,
  type CurrencyFieldProps,
} from "./components/form/fields/currency-field";
export {
  SecretField,
  type SecretFieldConfig,
  type SecretFieldProps,
} from "./components/form/fields/secret-field";
export {
  OtpField,
  type OtpFieldConfig,
  type OtpFieldProps,
} from "./components/form/fields/otp-field";
export {
  DateField,
  type DateFieldConfig,
  type DateFieldProps,
} from "./components/form/fields/date-field";
export {
  TimeField,
  type TimeFieldConfig,
  type TimeFieldProps,
} from "./components/form/fields/time-field";
export {
  MonthField,
  type MonthFieldConfig,
  type MonthFieldProps,
} from "./components/form/fields/month-field";
export {
  YearField,
  type YearFieldConfig,
  type YearFieldProps,
} from "./components/form/fields/year-field";
export {
  WeekField,
  type WeekFieldConfig,
  type WeekFieldProps,
} from "./components/form/fields/week-field";
export {
  DateTimeField,
  type DateTimeFieldConfig,
  type DateTimeFieldProps,
} from "./components/form/fields/date-time-field";
export {
  TagsField,
  type TagsFieldConfig,
  type TagsFieldProps,
} from "./components/form/fields/tags-field";
export {
  MentionsField,
  type MentionsFieldConfig,
  type MentionsFieldProps,
} from "./components/form/fields/mentions-field";
export {
  ColorField,
  type ColorFieldConfig,
  type ColorFieldProps,
} from "./components/form/fields/color-field";
export {
  SelectField,
  type SelectFieldConfig,
  type SelectFieldProps,
} from "./components/form/fields/select-field";
export {
  CascadeField,
  type CascadeFieldConfig,
  type CascadeFieldProps,
} from "./components/form/fields/cascade-field";
export {
  TreeSelectField,
  type TreeSelectFieldConfig,
  type TreeSelectFieldProps,
} from "./components/form/fields/tree-select-field";
export {
  AutocompleteField,
  type AutocompleteFieldConfig,
  type AutocompleteFieldProps,
} from "./components/form/fields/autocomplete-field";
export {
  SearchField,
  type SearchFieldConfig,
  type SearchFieldProps,
} from "./components/form/fields/search-field";
export {
  RadioField,
  type RadioFieldConfig,
  type RadioFieldProps,
} from "./components/form/fields/radio-field";
export {
  CheckboxField,
  type CheckboxFieldConfig,
  type CheckboxFieldProps,
  type CheckboxGroupProps,
  type CheckboxSingleProps,
} from "./components/form/fields/checkbox-field";
export {
  SwitchField,
  type SwitchFieldConfig,
  type SwitchFieldProps,
} from "./components/form/fields/switch-field";
export {
  SliderField,
  type SliderFieldConfig,
  type SliderFieldProps,
} from "./components/form/fields/slider-field";
export {
  FileField,
  type FileFieldConfig,
  type FileFieldProps,
} from "./components/form/fields/file-field";

// Navegação
export * from "./components/navigation/breadcrumbs/breadcrumbs";
export * from "./components/navigation/command-palette/command-palette";
export * from "./components/navigation/pagination/pagination";
export * from "./components/navigation/stepper/stepper";
export * from "./components/navigation/menubar/menubar";
export * from "./components/navigation/tabs/tabs";

// Sobreposição
export * from "./components/overlay/dialog/dialog";
// A galeria e o grupo; a vista (baixada sob demanda) e o botão da `Image` são internos.
export {
  Lightbox,
  LightboxGroup,
  lightboxParts,
  lightboxStates,
  type LightboxGroupProps,
  type LightboxItem,
  type LightboxPart,
  type LightboxProps,
} from "./components/overlay/lightbox/lightbox";
export * from "./components/overlay/dialog/confirmation";
export * from "./components/overlay/popover/popover";
export * from "./components/overlay/tooltip/tooltip";
export * from "./components/overlay/tour/tour";

// Casca
export * from "./components/shell/app-shell/app-shell";
export * from "./components/shell/app-shell/app-shell-context";
export * from "./components/shell/app-bar/app-bar";
export * from "./components/shell/auth-layout/auth-layout";
export * from "./components/shell/drawer/drawer";
export * from "./components/shell/user-menu/user-menu";
export * from "./components/shell/bottom-nav/bottom-nav";
export * from "./components/shell/nav/nav";
export * from "./components/shell/nav/nav-list";
export * from "./components/shell/nav/nav-badge";
export * from "./components/shell/page/page";
export * from "./components/shell/page/page-header";
export * from "./components/shell/row/row";
export * from "./components/shell/scroll-row/scroll-row";
export * from "./components/shell/scroll-area/scroll-area";
export * from "./components/shell/split-layout/split-layout";
export * from "./components/shell/stack/stack";

// Conflitos de nome entre módulos: o reexport nomeado decide qual vale na raiz.
// `disabledReason` da ação (o da navegação segue em `shell/nav/nav`).
export { disabledReason } from "./components/actions/action-menu/action-menu";
// `ColSpan` da grade `Row`/`Col` (o do formulário, só 1 a 12, segue em `form/field-types`).
export type { ColSpan } from "./components/shell/row/row";

// Utilitários públicos
export * from "./helpers";

// Setup
export * from "./lib/kit-provider";
export * from "./lib/kit-defaults";
export * from "./lib/theme";
export * from "./lib/messages";
export * from "./lib/messages/en-US";
export * from "./lib/icons";
export * from "./lib/customization";
export * from "./lib/data-state";
export * from "./lib/highlighter";

// Vocabulário de props
export type {
  KitColor,
  KitTone,
  KitVariant,
  KitDensity,
  KitRounded,
  HeadingLevel,
} from "./foundations/vocabulary";
