import type { $ZodErrorMap } from "zod/v4/core";

import { formatCount, formatPlural } from "./format";
import { builtInZodFallback } from "./zod-fallback";

/**
 * Todo texto que o kit mostra por conta própria (rótulos, avisos, nomes
 * acessíveis). O app troca qualquer um pelo `KitProvider`; texto que depende
 * de um valor é função.
 */
export interface KitMessages {
  // Estados de carregamento e erro.
  loading: string;
  loadingData: string;
  refreshing: string;
  retry: string;
  loadError: string;
  /** Título do erro de uma ação que falhou (ex.: a confirmação assíncrona). */
  actionFailed: string;
  noAccessTitle: string;
  noAccessDescription: string;
  /** Título do erro sem conexão (`QueryState`, `errorKind` `offline`). */
  offlineTitle: string;
  /** Dica do erro sem conexão. */
  offlineHint: string;
  /** Dica do erro de rede com conexão (`errorKind` `network`). */
  networkErrorHint: string;
  /** Dica do erro do servidor (`errorKind` `server`). */
  serverErrorHint: string;
  /** Título do erro de sessão expirada (`errorKind` `unauthorized`). */
  sessionExpiredTitle: string;
  /** Dica do erro de sessão expirada. */
  sessionExpiredHint: string;
  /** Título do erro de item não encontrado (`errorKind` `notFound`). */
  notFoundTitle: string;
  /** Dica do erro de item não encontrado. */
  notFoundHint: string;
  /** Título do vazio quando o `QueryState` não recebe `empty`. */
  emptyTitle: string;
  /** Rolagem infinita da `List`: o anúncio e o esqueleto enquanto carrega a próxima parte. */
  loadingMore: string;
  /** Rolagem infinita da `List`: a próxima parte falhou (o botão reusa `retry`). */
  loadMoreFailed: string;
  /** Rolagem infinita da `List`: o fim, sem mais itens (`endLabel`). */
  listEnd: string;

  // Ações comuns.
  cancel: string;
  close: string;
  back: string;
  next: string;
  skip: string;
  submit: string;
  save: string;
  discard: string;
  saved: string;
  moreActions: string;
  actionsOf: (name: string) => string;
  noValue: string;
  yes: string;

  // Avisos e notificações.
  dismissAlert: string;
  closeNotification: string;
  /** Nome acessível da região que reúne os toasts. */
  notifications: string;
  /** Título do toast de erro quando a própria mensagem de erro do `toast.promise` falha. */
  toastFallbackError: string;

  // Diálogo.
  /** Nome da alça do sheet no celular: o botão alterna a tela inteira (com `aria-expanded`). */
  dialogFullscreen: string;

  // Alterações não salvas e formulário.
  unsavedChangesLabel: string;
  unsavedChanges: string;
  discardChangesTitle: string;
  discardChangesDescription: string;
  keepEditing: string;
  formSaveErrorTitle: string;
  formSubmitError: string;
  formLoadErrorTitle: string;
  formLoadErrorDescription: string;

  // Validação do formulário.
  required: string;
  chooseAtLeastOne: string;
  mustCheck: string;
  chooseOneOption: string;
  /** Nas mensagens com contagem, o primeiro argumento é o número formatado e o segundo a contagem crua (para o `formatPlural`). */
  minLength: (min: string, count: number) => string;
  minItems: (min: string, count: number) => string;
  minValue: (min: string) => string;
  greaterThan: (min: string) => string;
  maxLength: (max: string, count: number) => string;
  maxItems: (max: string, count: number) => string;
  maxValue: (max: string) => string;
  lessThan: (max: string) => string;

  // Campos.
  selectPlaceholder: string;
  /**
   * Gatilho do select `multiple` com mais escolhas do que cabem: os primeiros
   * rótulos (já juntos) e quantos faltam, já formatado ("Caneca, Luminária +2").
   */
  selectedMore: (labels: string, more: string) => string;
  /** As letras de cada parte no padrão de digitação ("dd/mm/aaaa"). */
  datePartLetters: (part: "day" | "month" | "year") => string;
  /** Intervalo de datas, no campo e no padrão ("dd/mm/aaaa – dd/mm/aaaa"). */
  dateRange: (from: string, to: string) => string;
  dateInvalid: (pattern: string) => string;
  /** Erro do schema para o `Date` inválido (texto de data que não serve). */
  invalidDate: string;
  invalidCpf: string;
  invalidCnpj: string;
  invalidPhone: string;
  invalidCep: string;
  invalidEmail: string;
  dateMin: (min: string) => string;
  dateMax: (max: string) => string;
  dateUnavailable: string;
  openCalendar: string;
  calendarMonths: (year: string) => string;
  calendarYears: (from: string, to: string) => string;
  calendarPreviousYear: string;
  calendarNextYear: string;
  calendarPreviousYears: string;
  calendarNextYears: string;
  searchPlaceholder: string;
  searching: string;
  searchError: string;
  /** Painel do `SearchField` sem sugestões, com texto digitado: diz o que o Enter faz. */
  searchNoSuggestions: (text: string) => string;
  /** Anúncio do `SearchField`: quantas sugestões há. `count` é o número formatado; `rawCount`, a contagem crua (para o `formatPlural`). */
  suggestionCount: (count: string, rawCount: number) => string;
  nothingFound: string;
  createOption: (text: string) => string;
  removeOption: (label: string) => string;
  /** Botão "+N" do autocomplete com `maxChips`: abre a lista com as escolhas que não cabem. */
  moreChosen: (count: string) => string;
  /**
   * Lista do autocomplete com `minQueryLength`, enquanto o texto é curto demais
   * para buscar. `min` é o número formatado; `count`, a contagem crua (para o `formatPlural`).
   */
  searchTooShort: (min: string, count: number) => string;
  clearInput: string;
  /** Marca do campo não obrigatório (`requiredMark: "optional"`), depois do rótulo. */
  optionalMark: string;
  characterCount: (count: number, max?: number) => string;
  /** Aviso (região viva) de que o texto passou do limite do contador. */
  counterOver: (max: number) => string;
  openOptions: string;
  decrease: string;
  increase: string;
  otpDigit: (position: number, length: number) => string;
  rangeMin: string;
  rangeMax: string;
  /**
   * Nome fixo do botão do segredo `revealable`; o `aria-pressed` diz se o
   * texto está à vista.
   */
  secretReveal: string;
  /** Texto da área de soltar do campo de arquivo; `multiple` aceita vários. */
  fileDropPrompt: (multiple: boolean) => string;
  /** A área de soltar enquanto um arquivo é arrastado sobre ela. */
  fileDropActive: string;
  fileList: string;
  /** Botão do campo de arquivo no `layout="input"`; `multiple` aceita vários. */
  fileChoose: (multiple: boolean) => string;
  /** Texto da moldura do `layout="input"` sem arquivo escolhido. */
  fileNone: string;
  removeFile: (name: string) => string;
  /** Arquivo acima de `maxSize`; recebe o limite formatado ("5 MB"). */
  fileTooLarge: (max: string) => string;
  /** Tipo fora do `accept`; recebe o `accept` do campo. */
  fileTypeNotAccepted: (accept: string) => string;
  /** Arquivo além de `maxFiles`. */
  fileTooMany: (max: number) => string;
  /** Nome acessível da barra de progresso do envio de um arquivo. */
  fileUploading: (name: string) => string;
  fileUploadFailed: string;
  /** Erro do campo no envio do formulário com upload ainda em andamento. */
  fileUploadPending: string;
  /** Erro do campo no envio do formulário com upload que falhou. */
  fileUploadNotSent: string;
  /** Nome acessível do selo "+N" de um campo com vários erros; recebe quantos faltam ver. */
  moreErrors: (count: number) => string;
  /** Título do popover com os demais erros do campo. */
  moreErrorsTitle: string;
  /** Botão de adicionar item da seção repetível (sem `addLabel`). */
  addItem: string;
  /** Nome acessível do remover de um item; recebe o título do item ("Contato 1"). */
  removeItem: (title: string) => string;
  /** Nome acessível de subir o item na lista; recebe o título do item. */
  moveItemUp: (title: string) => string;
  /** Nome acessível de descer o item na lista; recebe o título do item. */
  moveItemDown: (title: string) => string;
  /** Título padrão de um item da seção repetível; recebe a posição (de 1). */
  repeatItemTitle: (position: number) => string;

  // Dados: filtros, tabela, métrica.
  filters: string;
  appliedFilters: string;
  removeFilter: (label: string) => string;
  clearFilters: string;
  /** Rótulo do campo de busca da `DataTable` (e da pílula dela). */
  search: string;
  /**
   * Sufixo só para leitor de tela depois do contador do botão "Filtros"
   * (nome "Filtros 1 ativo"); só é usado com `count` maior que zero.
   */
  filtersActive: (count: number) => string;
  /** Esvazia os campos do painel de filtros, sem aplicar. */
  filtersClear: string;
  /** Aplica o que foi escolhido no painel de filtros. */
  filtersApply: string;
  filteredEmptyTitle: string;
  filteredEmptyDescription: string;
  bulkActions: string;
  clearSelection: string;
  selectAllOnPage: string;
  /** "Selecionar os N" da `DataTable` (`strategy: "filtered"`); `count` já formatado. */
  selectAllFiltered: (count: string) => string;
  selectRow: (label: string) => string;
  sortBy: string;
  noSort: string;
  sortAscending: (column: string) => string;
  sortDescending: (column: string) => string;
  selectedCount: (count: number) => string;
  pageRange: (from: number, to: number, total: number) => string;
  rowsPerPage: string;
  /** Resumo do topo da tabela: o total de itens e, se houver, quantos filtros. */
  tableSummary: (total: number, filters: number) => string;
  /** Botão do menu de mostrar e esconder colunas. */
  columns: string;
  /** Motivo da coluna do nome travada no menu "Colunas" (a linha abre por ela). */
  columnLockedName: string;
  /** Nome do botão "?" da ajuda de uma coluna da DataTable (`hint`). */
  columnHint: (column: string) => string;
  /** Rótulo da linha de total (`footer` das colunas) e título do cartão dela no celular. */
  totals: string;
  /** Nome acessível do botão que expande a linha; recebe o nome da linha. */
  rowDetails: (label: string) => string;
  /** Rótulo curto do mesmo botão (no cartão) e da coluna dele. */
  rowDetailsShort: string;
  /** Descrição da linha clicável para leitor de tela: como abrir pelo teclado. */
  rowClickHint: string;
  /** Soma à descrição da linha quando a tabela tem seleção: o Espaço marca ou desmarca. */
  rowSelectHint: string;
  /** Soma à descrição da linha focável: as setas mudam de linha. */
  rowNavigateHint: string;
  /** Pista da linha com ações: a seta para a direita leva ao menu dela. */
  rowActionsHint: string;
  /** Nome da coluna da seleção única (só para leitor de tela). */
  selectionColumn: string;
  metricIncrease: (amount: string) => string;
  metricDecrease: (amount: string) => string;
  metricNoChange: string;
  /** Nome da região de carregando de uma métrica: diz qual métrica carrega. */
  metricLoading: (label: string) => string;

  // Conteúdo.
  chipClose: string;
  /** Nome do fechar quando o chip tem texto: distingue um chip do outro ("Remover Pedidos atrasados"). */
  chipCloseNamed: (label: string) => string;
  /**
   * Nome do "+N" do `AvatarGroup`: quantas pessoas não aparecem. `count` é o
   * número formatado; `rawCount`, a contagem crua (para o `formatPlural`).
   */
  avatarMore: (count: string, rawCount: number) => string;
  /**
   * Descrição do item com motivo num grupo (`ButtonToggle`, `ChipGroup`): diz
   * que o item está indisponível e por quê.
   */
  unavailableReason: (reason: string) => string;
  externalImage: string;
  copyCode: string;
  codeCopied: string;
  /** Nome do bloco de código rolável, com a linguagem quando o bloco a declara. */
  codeBlock: (language: string | undefined) => string;
  /** Botões de rolar do `MessageScroller` (primitivo) até o começo e o fim. */
  scrollToStart: string;
  scrollToEnd: string;

  // Navegação.
  breadcrumbs: string;
  /** Nome do botão `…` da trilha recolhida: quantos níveis ele abre. */
  breadcrumbsHidden: (count: number) => string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  /** Texto curto ao lado da seta do `PaginationPrevious` (primitivo). */
  previousPageShort: string;
  /** Texto curto ao lado da seta do `PaginationNext` (primitivo). */
  nextPageShort: string;
  pageNumber: (page: number) => string;
  pageOf: (page: number, pageCount: number) => string;
  /** Versão curta de `pageOf` ("5 de 12"), para a Pagination com bordas. */
  pageOfShort: (page: number, pageCount: number) => string;
  firstPage: string;
  lastPage: string;
  morePages: string;
  steps: string;
  stepDone: string;
  stepCurrent: string;
  stepUpcoming: string;
  stepError: string;
  stepDisabled: string;
  /** Marca sob o título da etapa que pode ser pulada. */
  stepOptional: string;
  /** Linha de ações do Stepper em modo assistente. */
  stepperBack: string;
  stepperNext: string;
  stepperFinish: string;
  /** Botões de rolar a lista de abas quando ela não cabe. */
  tabsScrollPrevious: string;
  tabsScrollNext: string;
  /** Nome acessível da aba com contagem; recebe o rótulo e a contagem formatada. */
  tabWithCount: (label: string, count: string) => string;
  commandPaletteTitle: string;
  commandPaletteDescription: string;
  commandPalettePlaceholder: string;
  commandPaletteEmpty: string;
  commandPaletteRecent: string;
  /** Nome da lista de ações da paleta, lido pelo leitor de tela. */
  commandPaletteSuggestions: string;

  // Moldura do app.
  mainNavigation: string;
  openMenu: string;
  /** Alça e botão que recolhem o `Sidebar` (primitivo). */
  toggleSidebar: string;
  /** Título (para leitor de tela) da gaveta do `Sidebar` (primitivo) no celular. */
  sidebarTitle: string;
  /** Descrição (para leitor de tela) da gaveta do `Sidebar` (primitivo) no celular. */
  sidebarDescription: string;
  skipToContent: string;
  /** Nome padrão do conteúdo do `SplitLayout` quando ele fica preso e rola (região focável). */
  splitLayoutMain: string;
  /** Item da barra inferior que abre o menu com o resto da navegação. */
  navMore: string;
  /**
   * Nome acessível do item da navegação recolhida (só ícone) com contagem de
   * pendências; recebe o rótulo e a contagem (maior que zero).
   */
  navItemWithCount: (label: string, count: number) => string;
  /**
   * Sufixo acessível da contagem de pendências, lido depois do rótulo visível
   * do item (`NavItemLabel`); recebe a contagem (maior que zero).
   */
  navItemCount: (count: number) => string;
  /** Nome do botão do rail que fixa o menu aberto, enquanto o menu está solto. */
  pinNavigation: string;
  /** Nome do botão do rail que solta o menu, enquanto ele está fixado aberto. */
  unpinNavigation: string;

  /** Nome da moldura de uma tabela do `Markdown` larga demais, que rola na horizontal. */
  scrollableTable: string;

  // Região que rola (`useScrollRegion`) e fileira deslizante (`ScrollRow`).
  /** Nome padrão de uma região que rola quando ela vira parada de Tab (sem `label` nem `labelledBy`). */
  scrollableRegion: string;
  /** Nome da seta do `ScrollRow` que rola para os itens anteriores. */
  scrollRowPrevious: string;
  /** Nome da seta do `ScrollRow` que rola para os próximos itens. */
  scrollRowNext: string;

  // Questionário (primitivo `Questionnaire`).
  /** Nome acessível da barra de progresso do questionário. */
  questionnaireProgressLabel: string;
  /** Texto do progresso: a pergunta atual e o total ("Pergunta 1 de 2"). */
  questionnaireProgress: (current: number, total: number) => string;
  /** Erro da pergunta obrigatória sem resposta. */
  questionnaireAnswerRequired: string;
  /** Erro da pergunta opcional sem resposta, que pode ser pulada. */
  questionnaireAnswerOrSkip: string;

  // Validação: o que o mapa de erros do kit não trata.
  /**
   * Mapa de erros do Zod do idioma das mensagens: o `createKitErrorMap` cai nele
   * nas issues que não traduz. Nos catálogos embutidos, delega ao
   * `z.locales.pt()` ou ao `z.locales.en()`, carregados junto com o
   * `createKitErrorMap` (sem ele, devolve `undefined` e vale o padrão do Zod).
   */
  zodFallback: $ZodErrorMap;
}

/**
 * Mensagens por locale: a chave é o locale ("es-ES") ou só a língua ("es"),
 * e o valor troca as mensagens daquele idioma (as que faltam vêm do catálogo
 * embutido do locale, ou do pt-BR). Vai na prop `messages` do `KitProvider`.
 */
export type KitMessagesByLocale = Readonly<Record<string, Partial<KitMessages>>>;

// As contagens das mensagens saem no idioma delas, não no `locale` do provider.
const ptBR = (value: number) => formatCount(value, "pt-BR");

// "1 pendente", "2 pendentes": o texto do contador de itens da navegação.
const navPending = (count: number) =>
  formatPlural(count, { 0: "# pendentes", one: "# pendente", other: "# pendentes" }, "pt-BR");

/**
 * As mensagens em pt-BR, o padrão do kit. Em inglês, `enUSMessages`
 * (`lib/messages/en-US`).
 */
export const defaultMessages: KitMessages = {
  loading: "Carregando",
  loadingData: "Carregando dados",
  refreshing: "Atualizando",
  retry: "Tentar de novo",
  loadError: "Não foi possível carregar",
  actionFailed: "Não foi possível concluir",
  emptyTitle: "Nenhum item",
  loadingMore: "Carregando mais itens…",
  loadMoreFailed: "Não foi possível carregar mais itens.",
  listEnd: "Não há mais itens.",
  noAccessTitle: "Sem acesso",
  noAccessDescription:
    "Você não tem permissão para ver isto. Peça acesso a quem administra o espaço.",
  offlineTitle: "Sem conexão",
  offlineHint: "Confira a internet e tente de novo.",
  networkErrorHint: "Verifique sua conexão e tente de novo.",
  serverErrorHint: "Tente de novo em instantes.",
  sessionExpiredTitle: "Sessão expirada",
  sessionExpiredHint: "Entre de novo para continuar.",
  notFoundTitle: "Não encontrado",
  notFoundHint: "O item pode ter sido removido ou o endereço mudou.",

  cancel: "Cancelar",
  close: "Fechar",
  back: "Voltar",
  next: "Próximo",
  skip: "Pular",
  submit: "Enviar",
  save: "Salvar",
  discard: "Descartar",
  saved: "Salvo",
  moreActions: "Mais ações",
  actionsOf: (name) => `Ações de ${name}`,
  noValue: "Sem valor",
  yes: "Sim",

  dismissAlert: "Dispensar aviso",
  closeNotification: "Fechar notificação",
  notifications: "Notificações",
  toastFallbackError: "Algo deu errado",

  dialogFullscreen: "Tela inteira",

  unsavedChangesLabel: "Alterações não salvas",
  unsavedChanges: "Há alterações não salvas.",
  discardChangesTitle: "Descartar alterações?",
  discardChangesDescription: "O que você preencheu neste formulário vai se perder.",
  keepEditing: "Continuar editando",
  formSaveErrorTitle: "Não foi possível salvar",
  formSubmitError: "Não foi possível salvar. Tente de novo em instantes.",
  formLoadErrorTitle: "Não foi possível carregar os dados",
  formLoadErrorDescription: "Confira a conexão e tente de novo.",

  required: "Preencha este campo.",
  chooseAtLeastOne: "Escolha ao menos uma opção.",
  mustCheck: "Marque para continuar.",
  chooseOneOption: "Escolha uma das opções.",
  minLength: (min, count) =>
    formatPlural(
      count,
      { one: `Use ao menos ${min} caractere.`, other: `Use ao menos ${min} caracteres.` },
      "pt-BR",
    ),
  minItems: (min, count) =>
    formatPlural(
      count,
      { one: `Escolha ao menos ${min} opção.`, other: `Escolha ao menos ${min} opções.` },
      "pt-BR",
    ),
  minValue: (min) => `Use um valor a partir de ${min}.`,
  greaterThan: (min) => `Use um valor maior que ${min}.`,
  maxLength: (max, count) =>
    formatPlural(
      count,
      {
        0: `Use no máximo ${max} caracteres.`,
        one: `Use no máximo ${max} caractere.`,
        other: `Use no máximo ${max} caracteres.`,
      },
      "pt-BR",
    ),
  maxItems: (max, count) =>
    formatPlural(
      count,
      {
        0: `Escolha no máximo ${max} opções.`,
        one: `Escolha no máximo ${max} opção.`,
        other: `Escolha no máximo ${max} opções.`,
      },
      "pt-BR",
    ),
  maxValue: (max) => `Use um valor até ${max}.`,
  lessThan: (max) => `Use um valor menor que ${max}.`,

  selectPlaceholder: "Escolha uma opção",
  selectedMore: (labels, more) => `${labels} +${more}`,
  datePartLetters: (part) => ({ day: "dd", month: "mm", year: "aaaa" })[part],
  dateRange: (from, to) => `${from} – ${to}`,
  dateInvalid: (pattern) => `Digite uma data válida, no formato ${pattern}.`,
  invalidDate: "Digite uma data válida.",
  invalidCpf: "Digite um CPF válido.",
  invalidCnpj: "Digite um CNPJ válido.",
  invalidPhone: "Digite um telefone válido.",
  invalidCep: "Digite um CEP válido.",
  invalidEmail: "Digite um e-mail válido.",
  dateMin: (min) => `Use uma data a partir de ${min}.`,
  dateMax: (max) => `Use uma data até ${max}.`,
  dateUnavailable: "Esta data não está disponível. Escolha outra.",
  openCalendar: "Abrir calendário",
  calendarMonths: (year) => `Meses de ${year}`,
  calendarYears: (from, to) => `Anos de ${from} a ${to}`,
  calendarPreviousYear: "Ano anterior",
  calendarNextYear: "Próximo ano",
  calendarPreviousYears: "Anos anteriores",
  calendarNextYears: "Próximos anos",
  searchPlaceholder: "Digite para buscar",
  searching: "Buscando…",
  searchError: "Não foi possível buscar. Digite de novo para tentar.",
  searchNoSuggestions: (text) => `Nenhuma sugestão. Aperte Enter para buscar “${text}”.`,
  suggestionCount: (count, rawCount) =>
    formatPlural(rawCount, { one: `${count} sugestão`, other: `${count} sugestões` }, "pt-BR"),
  nothingFound: "Nada encontrado.",
  createOption: (text) => `Criar “${text}”`,
  removeOption: (label) => `Remover ${label}`,
  moreChosen: (count) => `+${count}, mostrar mais escolhas`,
  searchTooShort: (min, count) =>
    formatPlural(
      count,
      {
        one: `Digite ao menos ${min} letra para buscar.`,
        other: `Digite ao menos ${min} letras para buscar.`,
      },
      "pt-BR",
    ),
  clearInput: "Limpar",
  optionalMark: "opcional",
  characterCount: (count, max) => (max === undefined ? ptBR(count) : `${ptBR(count)}/${ptBR(max)}`),
  counterOver: (max) =>
    formatPlural(
      max,
      {
        0: "Acima do limite de # caracteres",
        one: "Acima do limite de # caractere",
        other: "Acima do limite de # caracteres",
      },
      "pt-BR",
    ),
  openOptions: "Abrir opções",
  decrease: "Diminuir",
  increase: "Aumentar",
  otpDigit: (position, length) => `Dígito ${position} de ${length}`,
  rangeMin: "Mínimo",
  rangeMax: "Máximo",
  secretReveal: "Mostrar valor",
  fileDropPrompt: (multiple) =>
    multiple
      ? "Solte os arquivos aqui ou clique para escolher"
      : "Solte o arquivo aqui ou clique para escolher",
  fileDropActive: "Solte para adicionar",
  fileList: "Arquivos",
  fileChoose: (multiple) => (multiple ? "Escolher arquivos" : "Escolher arquivo"),
  fileNone: "Nenhum arquivo",
  removeFile: (name) => `Remover ${name}`,
  fileTooLarge: (max) => `Maior que o limite de ${max}.`,
  fileTypeNotAccepted: (accept) => `Tipo não aceito. Use ${accept}.`,
  fileTooMany: (max) =>
    formatPlural(
      max,
      {
        0: "Envie no máximo # arquivos.",
        one: "Envie só um arquivo.",
        other: "Envie no máximo # arquivos.",
      },
      "pt-BR",
    ),
  fileUploading: (name) => `Enviando ${name}`,
  fileUploadFailed: "Não foi possível enviar.",
  fileUploadPending: "Espere o envio dos arquivos terminar.",
  fileUploadNotSent: "Há arquivos que não foram enviados. Tente de novo ou remova-os.",
  moreErrors: (count) =>
    formatPlural(count, { 0: "Mais # erros", one: "Mais # erro", other: "Mais # erros" }, "pt-BR"),
  moreErrorsTitle: "Outros erros",
  addItem: "Adicionar",
  removeItem: (title) => `Remover ${title}`,
  moveItemUp: (title) => `Mover ${title} para cima`,
  moveItemDown: (title) => `Mover ${title} para baixo`,
  repeatItemTitle: (position) => `Item ${ptBR(position)}`,

  filters: "Filtros",
  appliedFilters: "Filtros aplicados",
  removeFilter: (label) => `Remover filtro ${label}`,
  clearFilters: "Limpar filtros",
  search: "Buscar",
  filtersActive: (count) =>
    formatPlural(count, { 0: "ativos", one: "ativo", other: "ativos" }, "pt-BR"),
  filtersClear: "Limpar",
  filtersApply: "Aplicar",
  filteredEmptyTitle: "Nada encontrado com esses filtros",
  filteredEmptyDescription: "Ajuste ou limpe os filtros para ver a lista inteira.",
  bulkActions: "Ações em lote",
  clearSelection: "Limpar seleção",
  selectAllOnPage: "Selecionar todas desta página",
  selectAllFiltered: (count) => `Selecionar os ${count}`,
  selectRow: (label) => `Selecionar ${label}`,
  sortBy: "Ordenar por",
  noSort: "Sem ordenação",
  sortAscending: (column) => `${column}, crescente`,
  sortDescending: (column) => `${column}, decrescente`,
  selectedCount: (count) =>
    formatPlural(
      count,
      { 0: "# selecionadas", one: "# selecionada", other: "# selecionadas" },
      "pt-BR",
    ),
  pageRange: (from, to, total) => `${ptBR(from)}–${ptBR(to)} de ${ptBR(total)}`,
  rowsPerPage: "Itens por página",
  tableSummary: (total, filters) => {
    const items = formatPlural(total, { 0: "# itens", one: "# item", other: "# itens" }, "pt-BR");
    if (filters === 0) return items;
    const filterCount = formatPlural(
      filters,
      { 0: "# filtros", one: "# filtro", other: "# filtros" },
      "pt-BR",
    );
    return `${items} · ${filterCount}`;
  },
  columns: "Colunas",
  columnLockedName: "Abre o item: fica sempre à vista.",
  columnHint: (column) => `Sobre ${column}`,
  totals: "Totais",
  rowDetails: (label) => `Detalhes de ${label}`,
  rowDetailsShort: "Detalhes",
  rowClickHint: "Pressione Enter para abrir.",
  rowSelectHint: "Espaço seleciona.",
  rowNavigateHint: "Use as setas para mudar de linha.",
  rowActionsHint: "Seta para a direita leva ao menu de ações da linha.",
  selectionColumn: "Seleção",
  metricIncrease: (amount) => `aumento de ${amount}`,
  metricDecrease: (amount) => `queda de ${amount}`,
  metricNoChange: "sem variação",
  metricLoading: (label) => `Carregando ${label}`,

  chipClose: "Remover",
  chipCloseNamed: (label) => `Remover ${label}`,
  avatarMore: (count, rawCount) =>
    formatPlural(
      rawCount,
      { one: `Mais ${count} pessoa`, other: `Mais ${count} pessoas` },
      "pt-BR",
    ),
  unavailableReason: (reason) => `Indisponível: ${reason}`,
  externalImage: "Imagem externa",
  copyCode: "Copiar código",
  codeCopied: "Código copiado",
  codeBlock: (language) => (language ? `Código ${language}` : "Código"),
  scrollToStart: "Rolar até o começo",
  scrollToEnd: "Rolar até o fim",

  breadcrumbs: "Trilha de navegação",
  breadcrumbsHidden: (count) =>
    formatPlural(
      count,
      {
        0: "Mostrar # níveis ocultos",
        one: "Mostrar # nível oculto",
        other: "Mostrar # níveis ocultos",
      },
      "pt-BR",
    ),
  pagination: "Paginação",
  previousPage: "Página anterior",
  nextPage: "Próxima página",
  previousPageShort: "Anterior",
  nextPageShort: "Próxima",
  pageNumber: (page) => `Página ${page}`,
  pageOf: (page, pageCount) => `Página ${page} de ${pageCount}`,
  pageOfShort: (page, pageCount) => `${page} de ${pageCount}`,
  firstPage: "Primeira página",
  lastPage: "Última página",
  morePages: "Mais páginas",
  steps: "Etapas",
  stepDone: "concluída",
  stepCurrent: "em andamento",
  stepUpcoming: "pendente",
  stepError: "com erro",
  stepDisabled: "indisponível",
  stepOptional: "Opcional",
  stepperBack: "Voltar",
  stepperNext: "Continuar",
  stepperFinish: "Concluir",
  tabsScrollPrevious: "Abas anteriores",
  tabsScrollNext: "Próximas abas",
  tabWithCount: (label, count) => `${label}, ${count}`,
  commandPaletteTitle: "Paleta de comandos",
  commandPaletteDescription: "Busque uma ação e tecle Enter para executar.",
  commandPalettePlaceholder: "Buscar ação…",
  commandPaletteEmpty: "Nenhuma ação encontrada.",
  commandPaletteRecent: "Recentes",
  commandPaletteSuggestions: "Sugestões",

  mainNavigation: "Navegação principal",
  openMenu: "Abrir menu",
  toggleSidebar: "Alternar menu lateral",
  sidebarTitle: "Menu lateral",
  sidebarDescription: "Mostra o menu lateral no celular.",
  skipToContent: "Pular para o conteúdo",
  splitLayoutMain: "Conteúdo principal",
  navMore: "Mais",
  navItemWithCount: (label, count) => `${label}, ${navPending(count)}`,
  navItemCount: navPending,
  pinNavigation: "Fixar menu",
  unpinNavigation: "Soltar menu",

  scrollableTable: "Tabela com rolagem lateral",
  scrollableRegion: "Área com rolagem",
  scrollRowPrevious: "Itens anteriores",
  scrollRowNext: "Próximos itens",

  questionnaireProgressLabel: "Progresso do questionário",
  questionnaireProgress: (current, total) => `Pergunta ${ptBR(current)} de ${ptBR(total)}`,
  questionnaireAnswerRequired: "Escolha uma resposta para continuar.",
  questionnaireAnswerOrSkip: "Escolha uma resposta ou pule a pergunta.",

  // O mapa do Zod em português só carrega com o `createKitErrorMap`: página
  // que não valida não paga pelos locales do Zod.
  zodFallback: builtInZodFallback("pt"),
};

/** Alias de `defaultMessages`: o catálogo pt-BR embutido, com nome de idioma. */
export const ptBRMessages: KitMessages = defaultMessages;
