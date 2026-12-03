import type { ReactNode } from "react";
import {
  ArrowDownIcon,
  ArrowDownRightIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDotIcon,
  CircleMinusIcon,
  Columns3Icon,
  CopyIcon,
  EllipsisIcon,
  EyeIcon,
  EyeOffIcon,
  FileIcon,
  FilterXIcon,
  HourglassIcon,
  InfoIcon,
  KeyRoundIcon,
  Loader2Icon,
  LoaderCircleIcon,
  LockIcon,
  MenuIcon,
  MinusIcon,
  OctagonXIcon,
  PanelLeftIcon,
  PlusIcon,
  RotateCcwIcon,
  SearchIcon,
  Trash2Icon,
  TriangleAlertIcon,
  UploadIcon,
  XIcon,
} from "lucide-react";

/**
 * Os ícones que o kit desenha por conta própria (os que o consumidor passa
 * por prop, como `prependIcon`, não entram). Cada nome é um papel, não um
 * desenho: `close` e `clear` são o mesmo X no padrão, mas um app pode
 * trocá-los separadamente. Troque pelo `icons` do `KitProvider`.
 *
 * O valor é um elemento (`<XIcon />` de qualquer biblioteca) que desenhe um
 * `<svg>`. O kit não mexe nele: dimensiona o `<svg>` por CSS no lugar onde o
 * desenha, e o tamanho é decisão dele. Passe o ícone sem tamanho (um
 * `size-*` ou `width` próprio é ignorado em alguns lugares e vence em
 * outros) e decorativo (`aria-hidden`); o nome acessível vem do controle.
 */
export const kitIconNames = [
  /** Fecha ou dispensa: Dialog, painel lateral, Alert, Toast, Chip, arquivo do campo. */
  "close",
  /** Limpa o valor ou a seleção: campos, Autocomplete, seleção da DataTable. */
  "clear",
  /** Marca de escolhido: Checkbox, opção de Select e menus, passo concluído, sucesso do Button. */
  "check",
  /** Carregando (o kit gira o ícone): Button, Toast, QueryState, Spinner. */
  "loading",
  /** Abre a lista de opções: Select, Autocomplete, mês e ano do calendário. */
  "dropdown",
  /** Abre e fecha um trecho (o kit o gira): seção do FormBuilder, linha da DataTable, Trace. */
  "expand",
  /** Anterior: Pagination, mês do calendário, rolar as abas. */
  "prev",
  /** Próximo: Pagination, mês do calendário, rolar as abas. */
  "next",
  /** Rola a lista do Select para cima. */
  "scrollUp",
  /** Rola a lista do Select para baixo. */
  "scrollDown",
  /** Volta ao fim da conversa (MessageScroller). */
  "scrollToEnd",
  /** Entre itens de uma sequência: Breadcrumbs, Stepper. */
  "separator",
  /** Abre o submenu de um menu. */
  "submenu",
  /** Mais ações ou itens escondidos: ActionMenu, Breadcrumbs, Pagination. */
  "more",
  /** Busca da CommandPalette. */
  "search",
  /** Copiar (CodeBlock); copiado usa `check`. */
  "copy",
  /** Abre a navegação no celular (AppBar e o Mais da BottomNav). */
  "menu",
  /** Abre e fecha a barra lateral (primitivo Sidebar) e fixa o rail da Drawer. */
  "sidebar",
  /** Tom informativo: Alert, Toast. */
  "info",
  /** Tom de sucesso: Alert, Toast. */
  "success",
  /** Tom de atenção: Alert, Toast, ação destrutiva do ActionMenu. */
  "warning",
  /** Tom de erro: Alert, Toast, erro do QueryState. */
  "danger",
  /** Erro de um campo ou de um arquivo, ao lado da mensagem. */
  "fieldError",
  /** Arquivo sem miniatura no campo de arquivo. */
  "file",
  /** Área de soltar do campo de arquivo. */
  "upload",
  /** Tentar de novo o envio de um arquivo. */
  "retry",
  /** Valor guardado do campo de segredo. */
  "secret",
  /** Mostra o segredo. */
  "show",
  /** Esconde o segredo. */
  "hide",
  /** Soma um passo no campo de número. */
  "increment",
  /** Tira um passo no campo de número. */
  "decrement",
  /** Adiciona um item (seção repetível do FormBuilder). */
  "add",
  /** Exclui ou descarta: item repetível, confirmação destrutiva. */
  "delete",
  /** Abre o calendário do campo de data. */
  "calendar",
  /** Coluna em ordem crescente. */
  "sortAscending",
  /** Coluna em ordem decrescente. */
  "sortDescending",
  /** Coluna que ordena, ainda sem ordem. */
  "sortable",
  /** Menu de colunas da DataTable. */
  "columns",
  /** Limpar os filtros (vazio por filtro da DataTable). */
  "clearFilters",
  /** Variação para cima (Metric). */
  "trendUp",
  /** Variação para baixo (Metric). */
  "trendDown",
  /** Sem variação (Metric). */
  "trendFlat",
  /** Sem acesso (QueryState). */
  "forbidden",
  /** Status `neutral` do StatusBadge. */
  "statusNeutral",
  /** Status `running` do StatusBadge (o kit o gira). */
  "statusRunning",
  /** Status `waiting` do StatusBadge. */
  "statusWaiting",
  /** Status `success` do StatusBadge. */
  "statusSuccess",
  /** Status `danger` do StatusBadge. */
  "statusDanger",
  /** Status `muted` do StatusBadge. */
  "statusMuted",
] as const;

/** O papel de um ícone do kit (um dos `kitIconNames`). */
export type KitIconName = (typeof kitIconNames)[number];

/** Um elemento por papel de ícone. */
export type KitIcons = Record<KitIconName, ReactNode>;

/** Os ícones padrão do kit (lucide). */
export const defaultIcons: KitIcons = {
  close: <XIcon aria-hidden />,
  clear: <XIcon aria-hidden />,
  check: <CheckIcon aria-hidden />,
  loading: <Loader2Icon aria-hidden />,
  dropdown: <ChevronDownIcon aria-hidden />,
  expand: <ChevronDownIcon aria-hidden />,
  prev: <ChevronLeftIcon aria-hidden />,
  next: <ChevronRightIcon aria-hidden />,
  scrollUp: <ChevronUpIcon aria-hidden />,
  scrollDown: <ChevronDownIcon aria-hidden />,
  scrollToEnd: <ArrowDownIcon aria-hidden />,
  separator: <ChevronRightIcon aria-hidden />,
  submenu: <ChevronRightIcon aria-hidden />,
  more: <EllipsisIcon aria-hidden />,
  search: <SearchIcon aria-hidden />,
  copy: <CopyIcon aria-hidden />,
  menu: <MenuIcon aria-hidden />,
  sidebar: <PanelLeftIcon aria-hidden />,
  info: <InfoIcon aria-hidden />,
  success: <CircleCheckIcon aria-hidden />,
  warning: <TriangleAlertIcon aria-hidden />,
  danger: <OctagonXIcon aria-hidden />,
  fieldError: <CircleAlertIcon aria-hidden />,
  file: <FileIcon aria-hidden />,
  upload: <UploadIcon aria-hidden />,
  retry: <RotateCcwIcon aria-hidden />,
  secret: <KeyRoundIcon aria-hidden />,
  show: <EyeIcon aria-hidden />,
  hide: <EyeOffIcon aria-hidden />,
  increment: <PlusIcon aria-hidden />,
  decrement: <MinusIcon aria-hidden />,
  add: <PlusIcon aria-hidden />,
  delete: <Trash2Icon aria-hidden />,
  calendar: <CalendarIcon aria-hidden />,
  sortAscending: <ArrowUpIcon aria-hidden />,
  sortDescending: <ArrowDownIcon aria-hidden />,
  sortable: <ArrowUpDownIcon aria-hidden />,
  columns: <Columns3Icon aria-hidden />,
  clearFilters: <FilterXIcon aria-hidden />,
  trendUp: <ArrowUpRightIcon aria-hidden />,
  trendDown: <ArrowDownRightIcon aria-hidden />,
  trendFlat: <MinusIcon aria-hidden />,
  forbidden: <LockIcon aria-hidden />,
  statusNeutral: <CircleDotIcon aria-hidden />,
  statusRunning: <LoaderCircleIcon aria-hidden />,
  statusWaiting: <HourglassIcon aria-hidden />,
  statusSuccess: <CircleCheckIcon aria-hidden />,
  statusDanger: <OctagonXIcon aria-hidden />,
  statusMuted: <CircleMinusIcon aria-hidden />,
};
