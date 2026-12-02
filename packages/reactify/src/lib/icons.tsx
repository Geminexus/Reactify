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
 * por prop, como `prependIcon`, não entram). Cada chave é um papel, não um
 * desenho: `close` e `clear` são o mesmo X no padrão, mas um app pode
 * trocá-los separadamente. Troque pelo `icons` do `KitProvider`.
 *
 * O valor é um elemento (`<XIcon />` de qualquer biblioteca) que desenhe um
 * `<svg>`. O kit não mexe nele: dimensiona o `<svg>` por CSS no lugar onde o
 * desenha, e o tamanho é decisão dele. Passe o ícone sem tamanho (um
 * `size-*` ou `width` próprio é ignorado em alguns lugares e vence em
 * outros) e decorativo (`aria-hidden`); o nome acessível vem do controle.
 */
export interface KitIcons {
  /** Fecha ou dispensa: Dialog, painel lateral, Alert, Toast, Chip, arquivo do campo. */
  close: ReactNode;
  /** Limpa o valor ou a seleção: campos, Autocomplete, seleção da DataTable. */
  clear: ReactNode;
  /** Marca de escolhido: Checkbox, opção de Select e menus, passo concluído, sucesso do Button. */
  check: ReactNode;
  /** Carregando (o kit gira o ícone): Button, Toast, QueryState, Spinner. */
  loading: ReactNode;
  /** Abre a lista de opções: Select, Autocomplete, mês e ano do calendário. */
  dropdown: ReactNode;
  /** Abre e fecha um trecho (o kit o gira): seção do FormBuilder, linha da DataTable, Trace. */
  expand: ReactNode;
  /** Anterior: Pagination, mês do calendário, rolar as abas. */
  prev: ReactNode;
  /** Próximo: Pagination, mês do calendário, rolar as abas. */
  next: ReactNode;
  /** Rola a lista do Select para cima. */
  scrollUp: ReactNode;
  /** Rola a lista do Select para baixo. */
  scrollDown: ReactNode;
  /** Volta ao fim da conversa (MessageScroller). */
  scrollToEnd: ReactNode;
  /** Entre itens de uma sequência: Breadcrumbs, Stepper. */
  separator: ReactNode;
  /** Abre o submenu de um menu. */
  submenu: ReactNode;
  /** Mais ações ou itens escondidos: ActionMenu, Breadcrumbs, Pagination. */
  more: ReactNode;
  /** Busca da CommandPalette. */
  search: ReactNode;
  /** Copiar (CodeBlock); copiado usa `check`. */
  copy: ReactNode;
  /** Abre a navegação no celular (AppShell). */
  menu: ReactNode;
  /** Abre e fecha a barra lateral (primitivo Sidebar). */
  sidebar: ReactNode;
  /** Tom informativo: Alert, Toast. */
  info: ReactNode;
  /** Tom de sucesso: Alert, Toast. */
  success: ReactNode;
  /** Tom de atenção: Alert, Toast, ação destrutiva do ActionMenu. */
  warning: ReactNode;
  /** Tom de erro: Alert, Toast, erro do QueryState. */
  danger: ReactNode;
  /** Erro de um campo ou de um arquivo, ao lado da mensagem. */
  fieldError: ReactNode;
  /** Arquivo sem miniatura no campo de arquivo. */
  file: ReactNode;
  /** Área de soltar do campo de arquivo. */
  upload: ReactNode;
  /** Tentar de novo o envio de um arquivo. */
  retry: ReactNode;
  /** Valor guardado do campo de segredo. */
  secret: ReactNode;
  /** Mostra o segredo. */
  show: ReactNode;
  /** Esconde o segredo. */
  hide: ReactNode;
  /** Soma um passo no campo de número. */
  increment: ReactNode;
  /** Tira um passo no campo de número. */
  decrement: ReactNode;
  /** Adiciona um item (seção repetível do FormBuilder). */
  add: ReactNode;
  /** Exclui ou descarta: item repetível, confirmação destrutiva. */
  delete: ReactNode;
  /** Abre o calendário do campo de data. */
  calendar: ReactNode;
  /** Coluna em ordem crescente. */
  sortAscending: ReactNode;
  /** Coluna em ordem decrescente. */
  sortDescending: ReactNode;
  /** Coluna que ordena, ainda sem ordem. */
  sortable: ReactNode;
  /** Menu de colunas da DataTable. */
  columns: ReactNode;
  /** Limpar os filtros (vazio por filtro da DataTable). */
  clearFilters: ReactNode;
  /** Variação para cima (Metric). */
  trendUp: ReactNode;
  /** Variação para baixo (Metric). */
  trendDown: ReactNode;
  /** Sem variação (Metric). */
  trendFlat: ReactNode;
  /** Sem acesso (QueryState). */
  forbidden: ReactNode;
  /** Status `neutral` do StatusBadge. */
  statusNeutral: ReactNode;
  /** Status `running` do StatusBadge (o kit o gira). */
  statusRunning: ReactNode;
  /** Status `waiting` do StatusBadge. */
  statusWaiting: ReactNode;
  /** Status `success` do StatusBadge. */
  statusSuccess: ReactNode;
  /** Status `danger` do StatusBadge. */
  statusDanger: ReactNode;
  /** Status `muted` do StatusBadge. */
  statusMuted: ReactNode;
}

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
