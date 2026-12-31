import type { ReactNode } from "react";
import {
  ArrowDownIcon,
  ArrowDownRightIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  ClockIcon,
  PipetteIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ChevronUpIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleHelpIcon,
  Columns3Icon,
  CopyIcon,
  EllipsisIcon,
  EyeIcon,
  EyeOffIcon,
  FileIcon,
  FilterXIcon,
  FunnelIcon,
  GripVerticalIcon,
  ImageIcon,
  InfoIcon,
  Loader2Icon,
  LockIcon,
  MenuIcon,
  MinusIcon,
  OctagonXIcon,
  PanelLeftIcon,
  PauseIcon,
  PinIcon,
  PaperclipIcon,
  PlayIcon,
  PlusIcon,
  RotateCcwIcon,
  SearchIcon,
  SearchXIcon,
  SendIcon,
  SquareIcon,
  Trash2Icon,
  TriangleAlertIcon,
  UploadIcon,
  UserIcon,
  WifiOffIcon,
  WrenchIcon,
  XIcon,
  SunIcon,
  StarIcon,
  MoonIcon,
  MonitorIcon,
  ScanIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react";

/**
 * Os ícones que o kit desenha por conta própria (os que o consumidor passa
 * por prop, como `prependIcon`, não entram). Cada nome é um papel, não um
 * desenho: `close` e `clear` são o mesmo X no padrão, mas um app pode
 * trocá-los separadamente. Troque pelo `icons` do `KitProvider`.
 *
 * O valor é um elemento (`<XIcon />` de qualquer biblioteca) que desenhe um
 * `<svg>`. O kit dimensiona o `<svg>` por CSS no lugar onde o desenha, e o
 * tamanho é decisão dele: o `KitProvider` tira do `className` do elemento as
 * classes de tamanho (`size-*`, `w-*`, `h-*`). Passe o ícone decorativo
 * (`aria-hidden`); o nome acessível vem do controle.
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
  /** Primeira página: Pagination com bordas. */
  "first",
  /** Última página: Pagination com bordas. */
  "last",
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
  /** Abre e fecha a barra lateral (primitivo Sidebar). */
  "sidebar",
  /** Fixa o rail da Drawer aberto (botão de alternância). */
  "pin",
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
  /** Sobe o item na seção repetível (`sortable`). */
  "moveUp",
  /** Desce o item na seção repetível (`sortable`). */
  "moveDown",
  /** Abre o calendário do campo de data. */
  "calendar",
  /** Abre a lista de horários do campo de hora. */
  "clock",
  /** O conta-gotas do campo de cor: pega uma cor da tela. */
  "eyeDropper",
  /** Coluna em ordem crescente. */
  "sortAscending",
  /** Coluna em ordem decrescente. */
  "sortDescending",
  /** Coluna que ordena, ainda sem ordem. */
  "sortable",
  /** A alça que arrasta o cartão do Kanban no toque. */
  "dragHandle",
  /** Menu de colunas da DataTable. */
  "columns",
  /** Limpar os filtros (vazio por filtro da DataTable). */
  "clearFilters",
  /** Abre o painel de filtros (TableFilters no modo painel). */
  "filter",
  /** Variação para cima (Metric). */
  /** A seta do link que abre em nova aba (Link). */
  "external",
  "trendUp",
  /** Variação para baixo (Metric). */
  "trendDown",
  /** Sem variação (Metric). */
  "trendFlat",
  /** Sem acesso (QueryState). */
  "forbidden",
  /** Sem conexão (erro `offline` do QueryState). */
  "offline",
  /** Item não encontrado (erro `notFound` do QueryState). */
  "notFound",
  /** Em manutenção (ErrorPage). */
  "maintenance",
  /** Ajuda de um rótulo, com o texto num tooltip: `hint` da coluna da DataTable. */
  "hint",
  /** Reserva do Avatar sem imagem nem nome. */
  "user",
  /** Reserva da Image sem src ou com erro. */
  "image",
  /** Tema claro em vigor (ThemeToggle). */
  "themeLight",
  /** Tema escuro em vigor (ThemeToggle). */
  "themeDark",
  /** Tema do aparelho em vigor (ThemeToggle, modo `cycle`). */
  "themeSystem",
  /** A estrela da nota (Rating). */
  "star",
  /** Retoma a troca automática (Carousel). */
  "play",
  /** Pausa a troca automática (Carousel). */
  "pause",
  /** Envia a mensagem (Chat). */
  "send",
  /** Para a resposta em curso (Chat). */
  "stop",
  /** Anexa um arquivo à mensagem (Chat). */
  "attach",
  /** Aproxima a imagem (Lightbox). */
  "zoomIn",
  /** Afasta a imagem (Lightbox). */
  "zoomOut",
  /** Volta a imagem ao ajuste à tela (Lightbox). */
  "zoomReset",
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
  first: <ChevronsLeftIcon aria-hidden />,
  last: <ChevronsRightIcon aria-hidden />,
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
  pin: <PinIcon aria-hidden />,
  info: <InfoIcon aria-hidden />,
  success: <CircleCheckIcon aria-hidden />,
  warning: <TriangleAlertIcon aria-hidden />,
  danger: <OctagonXIcon aria-hidden />,
  fieldError: <CircleAlertIcon aria-hidden />,
  file: <FileIcon aria-hidden />,
  upload: <UploadIcon aria-hidden />,
  retry: <RotateCcwIcon aria-hidden />,
  show: <EyeIcon aria-hidden />,
  hide: <EyeOffIcon aria-hidden />,
  increment: <PlusIcon aria-hidden />,
  decrement: <MinusIcon aria-hidden />,
  add: <PlusIcon aria-hidden />,
  delete: <Trash2Icon aria-hidden />,
  moveUp: <ArrowUpIcon aria-hidden />,
  moveDown: <ArrowDownIcon aria-hidden />,
  calendar: <CalendarIcon aria-hidden />,
  clock: <ClockIcon aria-hidden />,
  eyeDropper: <PipetteIcon aria-hidden />,
  sortAscending: <ArrowUpIcon aria-hidden />,
  sortDescending: <ArrowDownIcon aria-hidden />,
  sortable: <ArrowUpDownIcon aria-hidden />,
  dragHandle: <GripVerticalIcon aria-hidden />,
  columns: <Columns3Icon aria-hidden />,
  clearFilters: <FilterXIcon aria-hidden />,
  filter: <FunnelIcon aria-hidden />,
  external: <ArrowUpRightIcon aria-hidden />,
  trendUp: <ArrowUpRightIcon aria-hidden />,
  trendDown: <ArrowDownRightIcon aria-hidden />,
  trendFlat: <MinusIcon aria-hidden />,
  forbidden: <LockIcon aria-hidden />,
  offline: <WifiOffIcon aria-hidden />,
  notFound: <SearchXIcon aria-hidden />,
  maintenance: <WrenchIcon aria-hidden />,
  hint: <CircleHelpIcon aria-hidden />,
  user: <UserIcon aria-hidden />,
  image: <ImageIcon aria-hidden />,
  themeLight: <SunIcon aria-hidden />,
  themeDark: <MoonIcon aria-hidden />,
  themeSystem: <MonitorIcon aria-hidden />,
  star: <StarIcon aria-hidden />,
  play: <PlayIcon aria-hidden />,
  pause: <PauseIcon aria-hidden />,
  send: <SendIcon aria-hidden />,
  stop: <SquareIcon aria-hidden />,
  attach: <PaperclipIcon aria-hidden />,
  zoomIn: <ZoomInIcon aria-hidden />,
  zoomOut: <ZoomOutIcon aria-hidden />,
  zoomReset: <ScanIcon aria-hidden />,
};
