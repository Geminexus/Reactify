import {
  sparklineParts,
  accordionParts,
  actionBarParts,
  actionMenuParts,
  alertParts,
  appBarParts,
  appShellParts,
  autocompleteFieldParts,
  avatarGroupParts,
  avatarParts,
  bottomNavParts,
  breadcrumbsParts,
  buttonParts,
  buttonToggleParts,
  cardParts,
  checkboxFieldParts,
  chipGroupParts,
  chipParts,
  codeBlockParts,
  commandPaletteParts,
  confirmationParts,
  contextMenuParts,
  dataTableParts,
  dateFieldParts,
  descriptionListParts,
  dialogParts,
  drawerParts,
  emptyStateParts,
  expandableTextParts,
  fieldParts,
  fileFieldParts,
  formBuilderParts,
  formDialogParts,
  highlightParts,
  imageParts,
  listItemParts,
  listParts,
  markdownParts,
  metricParts,
  navListParts,
  otpFieldParts,
  pageParts,
  paginationParts,
  popoverParts,
  progressParts,
  queryStateParts,
  radioFieldParts,
  saveBarParts,
  searchFieldParts,
  scrollIndexParts,
  scrollRowParts,
  selectFieldParts,
  skeletonParts,
  sliderFieldParts,
  splitLayoutParts,
  stepperParts,
  switchFieldParts,
  tableFiltersParts,
  tabsParts,
  toastParts,
  tooltipParts,
  truncatedTextParts,
  type KitComponentDefaults,
  type KitComponentName,
} from "@geminexus/reactify";

type Defaults<K extends KitComponentName> = KitComponentDefaults[K];

// As partes que a chave aceita em `classNames`, tiradas do tipo dos padrões.
type PartOf<K extends KitComponentName> = "classNames" extends keyof Defaults<K>
  ? keyof NonNullable<Defaults<K>["classNames" & keyof Defaults<K>]>
  : never;

/**
 * Uma linha da tabela de partes. O tipo amarra cada campo a
 * `KitComponentDefaults`: `parts` só aceita partes da chave (e `null` quando
 * ela não tem `classNames`), e `root`/`slots` são `true` exatamente quando a
 * chave aceita `className`/`slots`. As listas vêm dos arrays `xParts`
 * exportados, a fonte única de cada componente.
 */
interface PartsEntry<K extends KitComponentName> {
  /** Onde a chave vale, em palavras. */
  where: string;
  parts: [PartOf<K>] extends [never] ? null : readonly PartOf<K>[];
  root: "className" extends keyof Defaults<K> ? true : false;
  slots: "slots" extends keyof Defaults<K> ? true : false;
}

/**
 * Cada chave de `KitComponentDefaults`, com as partes dela. Chave nova sem
 * linha não compila (o `make code:typecheck` checa o site).
 */
export const partsByKey: { [K in KitComponentName]: PartsEntry<K> } = {
  ActionBar: { where: "ActionBar", parts: actionBarParts, root: true, slots: false },
  ActionMenu: { where: "ActionMenu", parts: actionMenuParts, root: true, slots: false },
  Alert: { where: "Alert", parts: alertParts, root: true, slots: true },
  AppBar: { where: "AppBar", parts: appBarParts, root: true, slots: true },
  AppShell: { where: "AppShell", parts: appShellParts, root: true, slots: false },
  AutocompleteField: {
    where: "campo autocomplete",
    parts: autocompleteFieldParts,
    root: false,
    slots: false,
  },
  Avatar: { where: "Avatar", parts: avatarParts, root: true, slots: false },
  AvatarGroup: { where: "AvatarGroup", parts: avatarGroupParts, root: true, slots: true },
  BottomNav: { where: "BottomNav", parts: bottomNavParts, root: true, slots: false },
  Breadcrumbs: { where: "Breadcrumbs", parts: breadcrumbsParts, root: true, slots: true },
  Button: {
    where: "Button, inclusive os internos (fechar do Dialog, do Chip)",
    parts: buttonParts,
    root: true,
    slots: true,
  },
  ButtonToggle: { where: "ButtonToggle", parts: buttonToggleParts, root: true, slots: false },
  Card: {
    where: "Card e os cartões internos (filtros)",
    parts: cardParts,
    root: true,
    slots: true,
  },
  CheckboxField: { where: "campo checkbox", parts: checkboxFieldParts, root: false, slots: false },
  Chip: { where: "Chip", parts: chipParts, root: true, slots: false },
  ChipGroup: { where: "ChipGroup", parts: chipGroupParts, root: true, slots: true },
  CodeBlock: {
    where: "CodeBlock e blocos de código do Markdown",
    parts: codeBlockParts,
    root: true,
    slots: false,
  },
  Collection: { where: "useCollection", parts: null, root: false, slots: false },
  CommandPalette: { where: "CommandPalette", parts: commandPaletteParts, root: true, slots: true },
  Confirmation: {
    where: "confirm() e o Descartar do Dialog",
    parts: confirmationParts,
    root: true,
    slots: true,
  },
  ContextMenu: { where: "ContextMenu", parts: contextMenuParts, root: true, slots: false },
  Container: { where: "Container", parts: null, root: true, slots: false },
  DataTable: { where: "DataTable", parts: dataTableParts, root: true, slots: true },
  DateField: { where: "campo date", parts: dateFieldParts, root: false, slots: false },
  DescriptionList: {
    where: "DescriptionList",
    parts: descriptionListParts,
    root: true,
    slots: true,
  },
  Dialog: {
    where: "Dialog, FormDialog e as confirmações",
    parts: dialogParts,
    root: true,
    slots: true,
  },
  Drawer: { where: "Drawer", parts: drawerParts, root: true, slots: false },
  EmptyState: {
    where: "EmptyState e o vazio e o erro do QueryState, da List e da DataTable",
    parts: emptyStateParts,
    root: true,
    slots: false,
  },
  Field: { where: "moldura de todo campo", parts: fieldParts, root: false, slots: false },
  FileField: { where: "campo file", parts: fileFieldParts, root: false, slots: false },
  FormBuilder: { where: "FormBuilder", parts: formBuilderParts, root: true, slots: false },
  FormDialog: {
    where: "FormDialog (soma à chave Dialog)",
    parts: formDialogParts,
    root: true,
    slots: false,
  },
  Haptics: {
    where: "useHaptic e o feedback.haptic do Button",
    parts: null,
    root: false,
    slots: false,
  },
  Highlight: { where: "Highlight", parts: highlightParts, root: true, slots: false },
  Image: { where: "Image", parts: imageParts, root: true, slots: false },
  List: { where: "List", parts: listParts, root: true, slots: true },
  ListItem: { where: "ListItem", parts: listItemParts, root: true, slots: false },
  Markdown: { where: "Markdown", parts: markdownParts, root: true, slots: true },
  Metric: { where: "Metric", parts: metricParts, root: true, slots: true },
  NavList: {
    where: "a navegação da Drawer (submenu e partes)",
    parts: navListParts,
    root: false,
    slots: false,
  },
  OtpField: { where: "campo otp", parts: otpFieldParts, root: false, slots: false },
  Page: { where: "Page", parts: pageParts, root: true, slots: true },
  Pagination: { where: "Pagination", parts: paginationParts, root: true, slots: true },
  Popover: { where: "Popover", parts: popoverParts, root: true, slots: true },
  Progress: { where: "Progress", parts: progressParts, root: true, slots: false },
  QueryState: { where: "QueryState", parts: queryStateParts, root: true, slots: true },
  RadioField: { where: "campo radio", parts: radioFieldParts, root: false, slots: false },
  Row: { where: "Row", parts: null, root: true, slots: false },
  Col: { where: "Col", parts: null, root: true, slots: false },
  SaveBar: { where: "SaveBar", parts: saveBarParts, root: true, slots: true },
  ScrollIndex: { where: "ScrollIndex", parts: scrollIndexParts, root: true, slots: true },
  ScrollRow: { where: "ScrollRow", parts: scrollRowParts, root: true, slots: true },
  SearchField: { where: "campo search", parts: searchFieldParts, root: true, slots: false },
  SelectField: { where: "campo select", parts: selectFieldParts, root: false, slots: false },
  Skeleton: { where: "Skeleton de tabela", parts: skeletonParts, root: true, slots: false },
  SliderField: { where: "campo slider", parts: sliderFieldParts, root: false, slots: false },
  SplitLayout: { where: "SplitLayout", parts: splitLayoutParts, root: true, slots: false },
  Stack: { where: "Stack", parts: null, root: true, slots: false },
  Stepper: { where: "Stepper", parts: stepperParts, root: true, slots: true },
  SwitchField: { where: "campo switch", parts: switchFieldParts, root: false, slots: false },
  TableFilters: { where: "TableFilters", parts: tableFiltersParts, root: true, slots: true },
  Tabs: { where: "Tabs", parts: tabsParts, root: true, slots: true },
  Timing: {
    where: "useDebouncedValue e useDebouncedCallback",
    parts: null,
    root: false,
    slots: false,
  },
  Toast: { where: "Toast", parts: toastParts, root: true, slots: false },
  Tooltip: { where: "Tooltip (o balão)", parts: tooltipParts, root: true, slots: false },
  TruncatedText: { where: "TruncatedText", parts: truncatedTextParts, root: true, slots: false },
  ExpandableText: { where: "ExpandableText", parts: expandableTextParts, root: true, slots: false },
  Accordion: { where: "Accordion", parts: accordionParts, root: true, slots: false },
  RelativeTime: { where: "RelativeTime", parts: null, root: true, slots: false },
  Reveal: { where: "Reveal", parts: null, root: true, slots: false },
  Sparkline: { where: "Sparkline", parts: sparklineParts, root: true, slots: false },
};

/** Campos de texto sem partes próprias: a chave `Field` vale para eles. */
export const fieldOnly = ["TextField", "Textarea", "Number", "Currency", "Secret"] as const;
