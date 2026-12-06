import type { ComponentGroupId } from "../lib/sections";

/**
 * A categoria (V13) de cada peça pública exportada pela raiz. Peça nova sem
 * linha aqui reprova o build da lista "Todos os componentes". A página de
 * componente declara a mesma categoria no `defineComponentDoc`.
 */
export const componentCategories: Readonly<Record<string, ComponentGroupId>> = {
  // Casca: o esqueleto da tela e o layout.
  AppShell: "casca",
  AppBar: "casca",
  BottomNav: "casca",
  Drawer: "casca",
  NavList: "casca",
  NavItemLabel: "casca",
  NavIconBadge: "casca",
  Page: "casca",
  PageHeader: "casca",
  Container: "casca",
  Row: "casca",
  Col: "casca",
  Stack: "casca",
  SplitLayout: "casca",
  // Contenção: ações e o que abre ou agrupa conteúdo.
  Button: "contencao",
  ActionBar: "contencao",
  ActionMenu: "contencao",
  ContextMenu: "contencao",
  Card: "contencao",
  Chip: "contencao",
  Dialog: "contencao",
  Confirmation: "contencao",
  Popover: "contencao",
  Tooltip: "contencao",
  List: "contencao",
  ListItem: "contencao",
  // Navegação.
  Breadcrumbs: "navegacao",
  Tabs: "navegacao",
  Stepper: "navegacao",
  Pagination: "navegacao",
  CommandPalette: "navegacao",
  // Formulário: o schema-driven e os campos convencionais.
  FormBuilder: "formulario",
  FormBody: "formulario",
  FormDialog: "formulario",
  FormSections: "formulario",
  SaveBar: "formulario",
  TextField: "formulario",
  TextareaField: "formulario",
  NumberField: "formulario",
  CurrencyField: "formulario",
  SecretField: "formulario",
  OtpField: "formulario",
  DateField: "formulario",
  SelectField: "formulario",
  AutocompleteField: "formulario",
  RadioField: "formulario",
  CheckboxField: "formulario",
  SwitchField: "formulario",
  SliderField: "formulario",
  FileField: "formulario",
  // Dados e exibição.
  DataTable: "dados",
  TableFilters: "dados",
  Metric: "dados",
  CodeBlock: "dados",
  Markdown: "dados",
  TruncatedText: "dados",
  TruncatedTextGroup: "dados",
  // Seleção.
  ButtonToggle: "selecao",
  ChipGroup: "selecao",
  // Feedback.
  Alert: "feedback",
  Progress: "feedback",
  QueryState: "feedback",
  Skeleton: "feedback",
  Toaster: "feedback",
  // Provedores: a fronteira do kit com o app e os padrões por subárvore.
  KitProvider: "provedores",
  KitDefaults: "provedores",
};
